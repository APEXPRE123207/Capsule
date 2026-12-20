<div align="center">

<img src="src/renderer/public/capsule_logo.png" alt="Capsule Logo" width="128" />

# Capsule

**Because Windows clearly wasn't going to give you a Dynamic Island — and even if it did, it would probably put Bing search and three Copilot buttons inside it.**

A sleek, transparent, audio-reactive floating Dynamic Island for Windows, built with **Tauri + Rust + React + TypeScript + pure caffeine**.

![Platform](https://img.shields.io/badge/Platform-Windows%2010%20%2F%2011-0078D4?style=flat-square&logo=windows)
![Runtime](https://img.shields.io/badge/Runtime-Tauri%20v2-24C8DB?style=flat-square&logo=tauri)
![Language](https://img.shields.io/badge/Language-Actual%20English-10B981?style=flat-square)
![Black%20Box](https://img.shields.io/badge/Ugly%20Black%20Rectangle-Evicted-8B5CF6?style=flat-square)
![Exit%20Button](https://img.shields.io/badge/Actually%20Closes-Yes%20Really-EC4899?style=flat-square)

</div>

---

## 🤔 What Is This Thing?

**Capsule** sits at the top of your Windows desktop like a tiny futuristic spaceship, quietly judging your music taste while keeping your favorite tools one hover away.

It morphs smoothly between states so it only steals screen space when you actually want it to:

```text
[ Idle Pill ]  ──(hover)──>  [ Hover Peek ]  ──(click)──>  [ Expanded Card ]  ──(full view)──>  [ Max Expand Hub ]
```

- **No ugly opaque black rectangle** behind the rounded corners. You can actually see your wallpaper through it. Revolutionary, we know.
- **No surprise Beijing timezone.** It displays *your* computer's actual local time. Groundbreaking engineering.
- **Actually English.** No mystery Mandarin jumpscares halfway through the setup guide or inside random buttons.
- **Long song titles stay in their lane.** They politely truncate with `...` instead of marching straight across the album art like they own the place.
- **A crisp round pill logo.** Zero awkwardly sliced-off text underneath it.
- **Transparent `introoo.mp4` startup intro** blended cleanly over a live animated wave background.

---

## ✨ Features (The Stuff That Actually Works)

### 🎧 Music, Lyrics & Over-the-Top Lighting
Because listening to Spotify without your screen pulsing like a miniature rave is apparently illegal.

- **Windows SMTC Detection:** Detects Spotify, Apple Music, and other whitelisted players automatically — no shady API keys required.
- **Full Playback Controls:** Play/Pause, Next, Previous, Seek bar, Album art, and Dominant-color extraction.
- **Fast Synchronized Lyrics:** Races `lrclib` + active player sources in parallel (`Promise.any`) so you aren't waiting until the chorus ends just to load verse one.
- **Karaoke Highlighting & Calibration:** Syllable progress, optional translation lyrics, offset calibration, and a **drag-to-resize lyrics bubble** for when you really need to read *every* dramatic syllable.
- **Real-Time Audio-Reactive Lights** *(powered by Windows Core Audio `IAudioMeterInformation` — zero background polling threads when paused)*:
  - **Border Bars:** Live 60fps sound bars dancing **all around the entire rounded perimeter** of the island, dynamically hugging its shape and corner radius via `ResizeObserver` (pointing inward so nothing gets chopped off by the window edge).
  - **Bass Glow:** Outer + inner border rim pulses with every bass hit and beat transient.
  - **Orbit Ring:** The classic circling light streak — now flares brighter on beats.
  - **Ambient Wave:** A soft breathing energy glow inside the island body.
  - **Mini Equalizer:** 5-bar equalizer right next to the album art.
  - **All Effects** *(for maximum dopamine)* or **Off** *(for when you're pretending to be productive)*.
- **4 Color Modes:** `Album Color`, `Capsule Neon` *(purple → blue → cyan)*, `Spectrum` *(full rainbow)*, and `Pure White` *(minimalist aesthetic™)*.
- **Easy to Find:** Lighting controls live in **both** *Theme Settings* **and** *Music Settings*, because nobody enjoys playing scavenger hunt inside a settings menu.

---

### 🧩 Expanded View (Quick Dashboard)
Hover for a peek, click for a clean floating dashboard without leaving whatever you're supposed to be doing:

- **Overview Widgets:** Now Playing card, System Performance Monitor (CPU / GPU / RAM / Disk / Network), Album Carousel, App Shortcuts, and URL Favorites.
- **Music & Lyrics Tab:** Album disc animation, controls, live lyrics, weather, and quick status.
- **Tools & Translation:** Fast access to everyday utilities without launching a whole browser.
- **Performance Monitor:** Real-time hardware telemetry with customizable targets and chart colors.
- **Custom Layout:** Reorder and toggle tabs and bottom navigation dots however you want.

---

### 🚀 Max Expand Hub (The Swiss Army Knife)
An icon-grid app launcher (long-press and drag to rearrange!) containing:

| App | What It Does |
| --- | --- |
| **Music & Lyrics** | Full-size artwork, reflections, dual-line scrolling lyrics, and volume control. |
| **Album** | Local image/video wallpaper & media gallery with carousel controls. |
| **URL Favorites** | Bookmark organizer for links you swear you'll read later. |
| **Local File Search** | Finds files on your drive without making you wait for Windows Search to finish meditating. |
| **Clipboard History** | Remembers what you copied three minutes ago (and lets you export/manage it cleanly). |
| **Scientific Calculator** | Not just `2 + 2`. Includes complex numbers, matrices, equation solver, coordinate graphing, formula display, unit conversion, and history. |
| **Toolbox** | Your new favorite tab (see below). |
| **Settings** | Themes, lights, opacity, blur, wallpapers (image or video), custom fonts, corner styles, pill/notch shape, spring animations, display picker, position lock, auto-hide in fullscreen, shortcuts, weather, music whitelist, and more. |

---

### 🛠 Toolbox Utilities
- **QR Code Generator** *(100% offline)*: Encode **Text / URL**, **Wi-Fi** (`WPA`/`WEP`/Open), or **Email**. Paste straight from clipboard, tweak error correction (`L`/`M`/`Q`/`H`), export size (`160–512px`), foreground/background colors, then **Copy PNG**, **Download PNG**, or **Download SVG**.
- **Download Tool:** Built-in file download manager with history.
- **Translate:** Quick text translation.
- **File Service:** Local file hashing & utilities.
- **Encoding Service:** JSON formatter/validator and UTF-8 Base64 encode/decode.
- **Network Service:** Quick network utilities.
- **File Compression:** Image compression & history.
- **Format Factory:** Image and video format conversion.
- **Software Quick Access:** Handy software utilities.

---

### 📸 Screenshot, OCR & Translation
Built-in screen capture overlay (`capture.html`) with:
- Region select, rectangle, line, pen, mosaic blur, undo, color & stroke size pickers
- One-click **OCR text extraction** with copy-to-clipboard panel
- **Image translation** overlay
- Save or copy directly to clipboard

---

### 🌤 Weather, Notifications & Drag-and-Drop
- **Weather:** IP geolocation (in English, thank you very much) or custom city lookup, multiple providers (`Open-Meteo` / `UAPI`), and live forecast display.
- **Notifications:** Slick island-native toast notifications with customizable sound behavior.
- **File Transfer Shelf:** Drag files onto the island without losing track of them.
- **Customization Galore:** Dark / Light / System themes, island opacity & blur, custom UI & lyrics fonts, pill or notch shape, corner style, animation speed, spring physics, and multi-monitor positioning.

---

## 🛑 Actually Exits Like a Normal Program
Unlike certain mysterious desktop widgets that refuse to die and haunt your PC like a Victorian ghost:

- **Visible Quit controls** in the Hover bar and Tray Menu.
- **System Tray → Quit** kills everything cleanly and immediately.
- **`Alt+F4` works.** Imagine that.
- **No watchdogs, no auto-resurrecting zombie processes, no fighting Task Manager, and no blocking Windows shutdown.**

---

## 🔨 Building (In the Cloud, So Your Fan Stays Quiet)

Capsule builds automatically via **GitHub Actions** (`.github/workflows/build.yml`) on `windows-latest`, producing `capsule-windows-x64.zip` containing:
- `capsule.exe` — standalone Windows executable
- `Capsule_1.0.0_x64-setup.exe` — NSIS installer (supports installing wherever you like, including your `W:` drive)

---

## 🧹 Things Intentionally Left Behind
We trimmed out a pile of unrelated clutter (AI/voice agents, mini-games, questionnaires, captcha screens, leftover dead styles, unused barrels) so the app stays focused on being an actually great Dynamic Island instead of a mid-2000s browser toolbar.

---

*Built because your desktop deserved better than a taskbar from 1995 — and yes, the pill actually moves to the bass now. You're welcome.*

