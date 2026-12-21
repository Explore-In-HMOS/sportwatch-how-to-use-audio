# How To Use Audio On SportWatch

SportWatch codelab for audio playback with `@system.audio`. A three-page swiper shows Now Playing (track, artist, status, progress, play, pause, stop), Playlist (track list, previous, play, next) and Volume (slider and plus/minus buttons). Two bundled MP3 files are copied into the app storage on first launch. Part of the [Explore-In-HMOS sample catalog](https://github.com/Explore-In-HMOS/hmos-index).

## Project

| | |
|---|---|
| Platform | SportWatch, `deviceType: ["liteWearable"]` in `config.json` |
| Language | JavaScript with HML and CSS (lite JS framework, FA model). Not ArkTS: there is no `.ets` code and no `module.json5` |
| SDK | HarmonyOS, compatible 4.0.0(10), target 6.0.1(21) (`build-profile.json5`) |
| System modules | `@system.audio` (playback), `@system.file` (seeding, track list, track info), `@system.device` (screen size and shape) |
| Permissions | None |
| Supported devices (README) | Huawei Watch GT 4/5/6/7, GT 4/5/6/7 Pro, Watch Fit 3/4/5, Watch Fit 4/5 Pro, Watch D2, Watch Ultimate, GT Runner 2 |

## Layout

| Path | Role |
|---|---|
| `entry/src/main/config.json` | Bundle name, device type, ability, page list |
| `entry/src/main/js/MainAbility/app.js` | Starts the seeding in `onCreate` |
| `entry/src/main/js/MainAbility/util/seed.js` | Copies the MP3 files and writes track info and playlist files; `onReady` reports completion |
| `entry/src/main/js/MainAbility/pages/index/index.js` | Layout calculation, track list, player callbacks, volume |
| `entry/src/main/js/MainAbility/pages/index/index.hml`, `index.css` | Swiper pages, loading screen, page dots |
| `entry/src/main/js/MainAbility/common/` | Button icons (`btn_*.png`) |
| `entry/src/main/js/MainAbility/i18n/` | Default template strings (`hello`, `world`); no page uses them |
| `entry/src/main/resources/rawfile/seed_music/` | `song1.mp3`, `song2.mp3` |

## How playback and seeding work

- `seed.run()` returns early when `internal://app/cur_playlist` exists. Otherwise it creates `music`, `music_info` and `folder`, copies the files from `internal://app/rawfile/seed_music/`, writes `music_info/<name>_info.txt` (JSON) and `folder/playlist1`, and writes `cur_playlist` last, as the "done" marker.
- To add a track, put the MP3 in `rawfile/seed_music/` and add it to `seedFiles` in `util/seed.js`. Devices that already have `cur_playlist` do not seed again: reinstall the app or clear its data.
- The page lists the files in `internal://app/music`; it does not read the playlist file.
- The loading screen closes only when both `layoutReady` (device info) and `listReady` (file list) are set. Every success and failure path must set its flag.
- `loadedIndex` is the track set as `audio.src`, `currentIndex` the selected one. `playCurrent` sets `src` only when they differ, so play after pause resumes. Stop, end and error reset `loadedIndex` to -1.
- Volume is 0 to 100 in the UI and 0 to 1 in `audio.volume`.
- Sizes are computed in `buildLayout` for round and rectangular screens and bound as inline styles; do not hard-code pixel sizes in the page.

## Build and run

1. Open the repository root in DevEco Studio 6.0.1 or later and let it sync.
2. `signingConfigs` in `build-profile.json5` is empty. Set up signing in DevEco Studio before installing on a watch: [Run on a SportWatch](https://github.com/Explore-In-HMOS/hmos-index/blob/main/docs/GETTING_STARTED.md#6-run-on-a-sportwatch).
3. Build: Build > Build Hap(s), or `hvigorw assembleHap --mode module -p product=default` with the DevEco command line tools.
4. Playback, files and volume need a SportWatch or the emulator; the Previewer is for layout only.

## Conventions

- `audio` is a shared object: keep the `audio.stop()` call in `onDestroy`.
- Lite JS only: no `@kit.*` imports and no ArkUI components. Use `@system.*` modules for device features.
- Write "SportWatch" in this repo, not "Lite Wearable". Keep `liteWearable` in `config.json` and `lite_wearable` in the bundle name: they are identifiers.
- Write "HarmonyOS", never "HarmonyOS NEXT" or "Harmony OS".
- The first line of `README.md` is the catalog index note; keep it first.
- Titles of how-to repos use "How To ..." with every word capitalized.
- Never commit signing material (`*.p12`, `*.cer`, `*.p7b`).
- License: MIT, `Copyright (c) 2026 Explore-In-HMOS`.
