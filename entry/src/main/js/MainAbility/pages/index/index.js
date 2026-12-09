import file from '@system.file';
import audio from '@system.audio';
import device from '@system.device';
import seed from '../../util/seed.js';

const DEFAULT_SIZE = 454;
const SIDE_PADDING = 32;

const STATUS = {
    playing: { text: 'Playing', color: '#3da76a' },
    paused: { text: 'Paused', color: '#fb8c00' },
    stopped: { text: 'Stopped', color: '#7a7a7a' },
    error: { text: 'Error', color: '#e53935' }
};

function px(value) {
    return `${Math.round(value)}px`;
}

function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
}

function buildLayout(width, height, isRound) {
    const usable = width - SIDE_PADDING;
    return {
        screenW: px(width),
        screenH: px(height),
        contentW: px(Math.min(380, usable)),
        listW: px(Math.min(400, usable)),
        progressW: px(Math.min(352, usable)),
        sliderW: px(clamp(width - 188, 120, 220)),
        listH: px(isRound ? 160 : clamp(height - 256, 112, 280)),
        topGap: px(isRound ? 30 : 24),
        controlGap: px(isRound ? 24 : 30),
        volumeGap: px(isRound ? 4 : 40),
        indicatorTop: px(height - 32)
    };
}

function assign(target, source) {
    for (const key in source) {
        if (!source.hasOwnProperty(key)) {
            continue;
        }
        target[key] = source[key];
    }
    return target;
}

function isRoundScreen(info) {
    if (info.screenShape) {
        return info.screenShape === 'circle';
    }
    return info.windowWidth === info.windowHeight;
}

function fileNameOf(uri) {
    const slash = uri.lastIndexOf('/');
    return slash >= 0 ? uri.substring(slash + 1) : uri;
}

function baseNameOf(name) {
    const dot = name.lastIndexOf('.');
    return dot > 0 ? name.substring(0, dot) : name;
}

function toTracks(fileList) {
    const tracks = [];
    if (!fileList) {
        return tracks;
    }
    for (let i = 0; i < fileList.length; i++) {
        if (fileList[i].type === 'dir') {
            continue;
        }
        tracks.push({ uri: fileNameOf(fileList[i].uri) });
    }
    return tracks;
}

export default {
    data: assign({
        loading: true,
        layoutReady: false,
        listReady: false,
        currentPage: 0,

        musicList: [],
        musicLen: 0,
        currentIndex: 0,
        loadedIndex: -1,

        currentTrackName: '',
        currentArtist: '',

        statusText: 'Ready',
        statusColor: '#3da76a',
        progressPercent: 0,

        volumeVal: 50
    }, buildLayout(DEFAULT_SIZE, DEFAULT_SIZE, true)),

    onInit: function () {
        const that = this;
        seed.onReady(function () {
            that.loadMusicList();
        });
        seed.run();
    },

    onReady: function () {
        const that = this;
        audio.volume = this.volumeVal / 100;

        audio.onplay = function () {
            that.setStatus(STATUS.playing);
        };
        audio.onpause = function () {
            that.setStatus(STATUS.paused);
        };
        audio.onstop = function () {
            that.resetPlayback(STATUS.stopped);
        };
        audio.onended = function () {
            that.resetPlayback(STATUS.stopped);
        };
        audio.onerror = function () {
            that.resetPlayback(STATUS.error);
        };
        audio.ontimeupdate = function () {
            that.updateProgress();
        };
    },

    onShow: function () {
        if (this.layoutReady) {
            return;
        }
        this.detectScreen();
    },

    onDestroy: function () {
        audio.stop();
    },

    detectScreen: function () {
        const that = this;
        device.getInfo({
            success: function (info) {
                that.applyScreen(info);
            },
            fail: function (data, code) {
                console.error(`device.getInfo err ${code}`);
                that.markLayoutReady();
            }
        });
    },

    applyScreen: function (info) {
        const width = info.windowWidth || DEFAULT_SIZE;
        const height = info.windowHeight || DEFAULT_SIZE;
        assign(this, buildLayout(width, height, isRoundScreen(info)));
        this.markLayoutReady();
    },

    markLayoutReady: function () {
        this.layoutReady = true;
        this.finishLoading();
    },

    finishLoading: function () {
        if (!this.layoutReady || !this.listReady) {
            return;
        }
        this.loading = false;
    },

    onPageChange: function (e) {
        this.currentPage = e.index;
    },

    setStatus: function (status) {
        this.statusText = status.text;
        this.statusColor = status.color;
    },

    resetPlayback: function (status) {
        this.setStatus(status);
        this.progressPercent = 0;
        this.loadedIndex = -1;
    },

    updateProgress: function () {
        if (!(audio.duration > 0)) {
            return;
        }
        this.progressPercent = Math.floor(audio.currentTime * 100 / audio.duration);
    },

    loadMusicList: function () {
        const that = this;
        file.list({
            uri: 'internal://app/music',
            success: function (data) {
                that.applyMusicList(data ? data.fileList : null);
            },
            fail: function (data, code) {
                console.error(`file.list err ${code}`);
                that.applyMusicList(null);
            }
        });
    },

    applyMusicList: function (fileList) {
        const tracks = toTracks(fileList);

        this.musicList = tracks;
        this.musicLen = tracks.length;
        this.currentIndex = 0;
        this.listReady = true;
        this.finishLoading();

        if (tracks.length === 0) {
            this.currentTrackName = 'No tracks';
            this.currentArtist = '';
            return;
        }
        this.loadTrackInfo(tracks[0].uri);
    },

    loadTrackInfo: function (fileName) {
        const that = this;
        const baseName = baseNameOf(fileName);

        that.currentTrackName = baseName;
        that.currentArtist = '';

        file.readText({
            uri: `internal://app/music_info/${baseName}_info.txt`,
            success: function (data) {
                that.applyTrackInfo(fileName, data.text);
            },
            fail: function (data, code) {
                console.info(`no info for ${fileName} (${code})`);
            }
        });
    },

    applyTrackInfo: function (fileName, text) {
        const current = this.musicList[this.currentIndex];
        let info;
        if (!current || current.uri !== fileName) {
            return;
        }

        try {
            info = JSON.parse(text);
        } catch (err) {
            console.error(`parse err ${err}`);
            return;
        }

        if (info.name) {
            this.currentTrackName = info.name;
        }
        if (info.artistName) {
            this.currentArtist = info.artistName;
        }
    },

    playCurrent: function () {
        if (this.musicLen === 0) {
            return;
        }
        if (this.loadedIndex !== this.currentIndex) {
            this.loadCurrentTrack();
        }
        audio.play();
    },

    loadCurrentTrack: function () {
        const track = this.musicList[this.currentIndex];
        audio.src = `internal://app/music/${track.uri}`;
        this.loadedIndex = this.currentIndex;
        this.progressPercent = 0;
        this.loadTrackInfo(track.uri);
    },

    pauseAudio: function () {
        audio.pause();
    },

    stopAudio: function () {
        audio.stop();
        this.loadedIndex = -1;
    },

    selectTrack: function (idx) {
        this.currentIndex = idx;
        this.playCurrent();
    },

    nextTrack: function () {
        this.stepTrack(1);
    },

    prevTrack: function () {
        this.stepTrack(-1);
    },

    stepTrack: function (delta) {
        if (this.musicLen === 0) {
            return;
        }
        this.currentIndex = (this.currentIndex + delta + this.musicLen) % this.musicLen;
        this.playCurrent();
    },

    volumeChange: function (e) {
        this.applyVolume(e.value);
    },

    addVolume: function () {
        this.applyVolume(Math.min(100, this.volumeVal + 10));
    },

    reduceVolume: function () {
        this.applyVolume(Math.max(0, this.volumeVal - 10));
    },

    applyVolume: function (v) {
        this.volumeVal = v;
        audio.volume = v / 100;
    }
};