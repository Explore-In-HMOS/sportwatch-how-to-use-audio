> **Note:** To access all shared projects, get information about environment setup, and view other guides, please visit [Explore-In-HMOS Index](https://github.com/Explore-In-HMOS/hmos-index).
>
> **Catalog:** See this project with related samples on the [catalog website](https://explore-in-hmos.github.io/projects/sportwatch-how-to-use-audio/), or [browse all samples](https://explore-in-hmos.github.io/). New here? Read the [introduction article](https://medium.com/huawei-developers/600-open-source-samples-for-building-harmonyos-apps-24bbb370caf6).

# How To Use Audio On SportWatch

This app shows how to implement basic audio playback features on SportWatch devices.

# Preview

<div>
  <img src="screenshots/screenshot1.png" width="25%">
  <img src="screenshots/screenshot2.png" width="25%">
  <img src="screenshots/screenshot3.png" width="25%">
</div>

# Use Cases

* Play, pause, and stop audio tracks.
* Navigate through a playlist.
* Adjust the volume with a slider or +/- controls.

# Technology

## Stack

* Languages: HML, JS
* Frameworks: 4.0.0(10)
* Tools: DevEco Studio Version 5.1.1.830
* Libraries:
    * @system.audio
    * @system.file
    * @system.router

## Required Permissions

No special permissions required.

# Directory Structure

```
entry/src/main/js/MainAbility/
├── app.js
├── util/
│   └── seed.js       ← seeding logic
├── common/
│   ├── btn_*.png
│   └── seed_music/   ← song1.mp3, song2.mp3 buraya
└── pages/
    └── index/
        ├── index.hml
        ├── index.css
        └── index.js
```

# Constraints and Restrictions

## Supported Device

* Huawei Sport (Lite) Watch GT 4/5/6/7
* Huawei Sport (Lite) GT4/5/6/7 Pro
* Huawei Sport (Lite) Fit 3/4/5
* Huawei Sport (Lite) Fit 4/5 Pro
* Huawei Sport (Lite) D2
* Huawei Sport (Lite) Ultimate 1
* Huawei Sport (Lite) GT Runner 2

# License

**How To Use Audio On SportWatch** is distributed under the terms of the MIT License.
See the [LICENSE](./LICENSE) for more information.
