import file from '@system.file';

const PLAYLIST_NAME = 'playlist1';

const seedFiles = [
    { name: 'song1.mp3', title: 'Song One', artist: 'Artist A', duration: 150 },
    { name: 'song2.mp3', title: 'Song Two', artist: 'Artist B', duration: 180 }
];

function baseNameOf(name) {
    const dot = name.lastIndexOf('.');
    return dot > 0 ? name.substring(0, dot) : name;
}

function countdown(total, onDone) {
    let remaining = total;
    return function () {
        remaining--;
        if (remaining > 0) {
            return;
        }
        onDone();
    };
}

export default {
    isReady: false,
    listeners: [],

    onReady: function (cb) {
        if (this.isReady) {
            cb();
            return;
        }
        this.listeners.push(cb);
    },

    notifyReady: function () {
        const cbs = this.listeners;
        this.isReady = true;
        this.listeners = [];
        for (let i = 0; i < cbs.length; i++) {
            cbs[i]();
        }
    },

    run: function () {
        const that = this;
        file.access({
            uri: 'internal://app/cur_playlist',
            success: function () {
                that.notifyReady();
            },
            fail: function () {
                that.createDirs(function () {
                    that.seedAll();
                });
            }
        });
    },

    createDirs: function (cb) {
        const dirs = ['internal://app/music', 'internal://app/music_info', 'internal://app/folder'];
        const done = countdown(dirs.length, cb);
        for (let i = 0; i < dirs.length; i++) {
            file.mkdir({ uri: dirs[i], success: done, fail: done });
        }
    },

    seedAll: function () {
        const that = this;
        let failed = 0;
        const finishOne = countdown(seedFiles.length, function () {
            if (failed > 0) {
                that.notifyReady();
                return;
            }
            that.writePlaylist();
        });
        const onFail = function () {
            failed++;
            finishOne();
        };

        for (let i = 0; i < seedFiles.length; i++) {
            that.copyOne(seedFiles[i], finishOne, onFail);
        }
    },

    copyOne: function (entry, onSuccess, onFail) {
        const that = this;
        file.copy({
            srcUri: `internal://app/rawfile/seed_music/${entry.name}`,
            dstUri: `internal://app/music/${entry.name}`,
            success: function () {
                that.writeMusicInfo(entry, onSuccess);
            },
            fail: function (data, code) {
                console.error(`seed copy err ${code} (${entry.name})`);
                onFail();
            }
        });
    },

    writeMusicInfo: function (entry, cb) {
        const info = {
            artistName: entry.artist,
            duration: entry.duration * 1000,
            id: 1,
            isPayed: false,
            isVipFlag: false,
            name: entry.title,
            progress: 0,
            userId: 1
        };

        file.writeText({
            uri: `internal://app/music_info/${baseNameOf(entry.name)}_info.txt`,
            text: JSON.stringify(info),
            success: function () {
                cb();
            },
            fail: function (data, code) {
                console.error(`writeText music_info err ${code}`);
                cb();
            }
        });
    },

    writePlaylist: function () {
        const that = this;
        let csv = '';
        for (let i = 0; i < seedFiles.length; i++) {
            const e = seedFiles[i];
            csv += `${e.name},1,0,${e.duration},${e.title},${e.artist};`;
        }

        file.writeText({
            uri: `internal://app/folder/${PLAYLIST_NAME}`,
            text: csv,
            success: function () {
                that.writeCurPlaylist();
            },
            fail: function (data, code) {
                console.error(`playlist write err ${code}`);
                that.notifyReady();
            }
        });
    },

    writeCurPlaylist: function () {
        const that = this;
        file.writeText({
            uri: 'internal://app/cur_playlist',
            text: `folder/${PLAYLIST_NAME}`,
            success: function () {
                that.notifyReady();
            },
            fail: function (data, code) {
                console.error(`cur_playlist write err ${code}`);
                that.notifyReady();
            }
        });
    }
};