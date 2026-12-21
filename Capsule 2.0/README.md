# Capsule

A lightweight Dynamic Island for Windows.

## Highlights

- **Dynamic Island Modes:** `idle`, `lyrics`, `hover`, `expanded`, `maxExpand`, `notification`, `fileTransfer`, `screenshot`, **Notch** & draggable **Pill** modes, click-to-expand default, touchpad-friendly wheel navigation
- **Hover Bar:** Quick actions (Hide, Brightness, Screenshot, Quit, Volume, Monitor) on left · Time / Date / Live Temp in center · Countdown Timer (plus Volume & Brightness sliders) on right
- **Music & Lyrics:** Windows SMTC playback detection & controls, circular spinning artwork, player whitelist w/ live Detect, **LRCLIB** synchronized lyrics + optional auto-translation + delay offset
- **Music Lights:** Live Windows Core Audio peak meter driving rotating orbit edge highlight, outer bass halo glow, optional perimeter contour bars, ambient wave, and mini equalizer
- **Weather:** Auto IP location + custom city search (Open-Meteo), °C / °F toggle, 4-day forecast
- **System Monitor:** CPU, RAM, Disks, Network speeds, Battery, OS/uptime with custom bar colors & refresh interval
- **Toolbox:** Safe Calculator, QR Code Generator (PNG export), File Hash (SHA-256 / SHA-1 / MD5), Color Converter, Unit Converter, and Encode utils (Base64, URL, JSON, UUID, Timestamp)
- **OCR & Translation:** Offline Windows OCR (`Windows.Media.Ocr`) + no-login Google Translate
- **Built-in Screenshot:** Win32 GDI capture (area crop or full screen) that auto-hides Capsule before capturing
- **Clipboard & URLs:** History tracking, search, pin, sensitive masking, URL monitor & domain blacklist, URL Favorites
- **Launcher, Files & Album:** Start Menu app launcher, bounded local file search, local photo/video album with zoom viewer & desktop wallpaper setter
- **Settings:** Quick Navigation w/ live search, Theme & Fonts, Layout reordering, Position & Auto-hide, Behavior & Perf, Music & Lights, Weather & Net, Monitor & OCR, Clipboard & URL, and 9 global Shortcuts

## Build (GitHub Actions)

Push to `main` (or trigger manually via **Actions → Build Capsule Windows App**) to generate:
- `Capsule.exe` (standalone)
- `Capsule_2.0.0_x64-setup.exe` (NSIS installer)

## License

[MIT License](./LICENSE) — Copyright (c) 2026 Soumyadip Chakrabarti (APEXPRE123207).
