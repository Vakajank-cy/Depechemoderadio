# Depeche Mode Radio 🎵

**Non-stop Depeche Mode in your browser, 24/7.** A small fan-made web app that plays a live Depeche Mode radio stream and lets you browse the band's studio albums. In English, Lithuanian and Russian (EN / LT / RU at the top).


## Download

**[⬇ Download Depeche-Mode-Radio.html](../../releases/latest/download/Depeche-Mode-Radio.html)** — open it in any browser and press Play. Nothing to install.

### Apps for every device

On the [latest release](../../releases/latest) you can also download a real app:

| Device | File |
|---|---|
| Windows | `Depeche-Mode-Radio-Setup-x.y.z.exe` (installer) or `Depeche-Mode-Radio-x.y.z-portable.exe` |
| Mac | `Depeche-Mode-Radio-x.y.z-mac-arm64.dmg` (Apple chip) or `-mac-x64.dmg` (Intel) |
| Linux | `Depeche-Mode-Radio-x.y.z-linux-x64.AppImage` or `.deb` |
| Android | `Depeche-Mode-Radio.apk` |
| iPhone | `Depeche-Mode-Radio.ipa` (install with AltStore or Sideloadly) |

## Features

- **Live radio:** plays the 24/7 *80s80s Depeche Mode* stream from [80s80s.de](https://www.80s80s.de) (MP3 192 kbps, with an AAC 64 kbps fallback).
- **Album browser:** every studio album with its track list. Click a song to find it on YouTube.
- Play / pause, volume, animated equalizer.
- Works with **lock-screen and media keys** (Media Session API).
- No account, no ads, no backend.

## Run locally

```bash
cd frontend
yarn install      # or: npm install
yarn start        # http://localhost:3000
```

## Build a static website

```bash
cd frontend
yarn build        # output: frontend/build/
```

Upload `frontend/build/` to GitHub Pages, Netlify or any static host.

## Good to know

- The current song title cannot be shown: the radio stream does not provide it to web browsers.
- `backend/` (FastAPI + MongoDB) is an old demo and is not used by the app.

## Disclaimer

This is an unofficial fan project, not affiliated with Depeche Mode, their labels or 80s80s / Regiocast. The radio stream belongs to 80s80s; the app only plays the public stream they publish. "Depeche Mode" and all album and song titles are the property of their respective owners.

## License

The code is released under the [MIT License](LICENSE).
