<div align="center">

<img src="public/assets/capsule_logo.png" alt="Capsule" width="112" height="112" />

# Capsule

**A Dynamic Island for Windows — because clearly your taskbar needed a dramatic roommate with better taste in lighting.**

<p>
  <a href="https://github.com/APEXPRE123207/Capsule/releases/latest"><img src="https://img.shields.io/badge/Download-Latest%20Release-ffffff?style=for-the-badge&logo=github&logoColor=white&labelColor=111113" alt="Download Latest Release" /></a>
  <img src="https://img.shields.io/badge/Platform-Windows%2010%20%2F%2011-0078D6?style=for-the-badge&logo=windows&logoColor=white" alt="Windows" />
  <img src="https://img.shields.io/badge/Built%20With-Tauri%20v2%20%2B%20React%2019-24C8DB?style=for-the-badge&logo=tauri&logoColor=white" alt="Tauri v2" />
  <img src="https://img.shields.io/badge/License-MIT-ffffff?style=for-the-badge&labelColor=111113" alt="MIT License" />
  <img src="https://img.shields.io/badge/Telemetry-Zero-22c55e?style=for-the-badge&labelColor=111113" alt="Zero Telemetry" />
</p>

<br />

<img src="docs/screenshots/music.png" alt="Capsule Music & Synced Lyrics" width="90%" />

*Pitch-black OLED glass. Synced lyrics. Bass-reactive orbit glow. Zero accounts. Actually exits when you tell it to.*

</div>

---

## 👀 Visual Tour

### Sleek Bars (Idle, Lyrics & Hover)
> Lives quietly at the top of your screen until you poke it — or until Spotify drops a chorus.

<div align="center">
  <img src="docs/screenshots/lyrics.png" alt="Lyrics Bar" width="76%" />
  <br />
  <sub><b>Lyrics Bar</b> — spinning vinyl cover art, current clock, live synced lyric line, mini equalizer, and quick pause.</sub>
</div>

<br />

<div align="center">
  <img src="docs/screenshots/hover.png" alt="Hover Bar" width="76%" />
  <br />
  <sub><b>Hover Bar</b> — quick icons on the left · time, date &amp; live temp centered · scroll-to-set countdown timer (plus volume/brightness sliders) on the right.</sub>
</div>

---

### Expanded & Full View
> Scroll down when you want the whole cockpit instead of a keyhole.

<div align="center">
  <img src="docs/screenshots/expanded.png" alt="Expanded Overview" width="90%" />
  <br />
  <sub><b>Expanded View</b> — live clock &amp; weather, now-playing controls, and instant shortcuts to your favorite panels.</sub>
</div>

<br />

<table>
  <tr>
    <td width="50%" align="center">
      <img src="docs/screenshots/toolbox.png" alt="Toolbox Encode Utilities" width="100%" />
      <br />
      <sub><b>Toolbox (6-in-1)</b> — Calc, QR Code, File Hash, Color, Units &amp; Encode utils.</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/screenshots/settings.png" alt="Settings Quick Navigation" width="100%" />
      <br />
      <sub><b>Settings → Quick Nav</b> — 11 sections with live search so you never play hide-and-seek.</sub>
    </td>
  </tr>
</table>

<div align="center">
  <img src="docs/screenshots/shortcuts.png" alt="Global Shortcuts" width="84%" />
  <br />
  <sub><b>Global Shortcuts</b> — click, press any combo, done. No editing cursed config files by hand.</sub>
</div>

---

## ✨ What It Actually Does

| Category | Features |
|---|---|
| 🎵 **Music & Lyrics** | Automatic Windows SMTC detection (Spotify, browsers, Apple Music, VLC — zero API keys), circular spinning artwork, seek bar, live **LRCLIB** synced lyrics, optional auto-translate line, offset calibration, player whitelist with live **Detect**. |
| 🌈 **Audio-Reactive Lights** | Live Windows Core Audio peak meter driving a rotating orbit edge highlight, outer bass halo glow, optional perimeter contour bars, ambient wave, and mini equalizer bars. 9 color modes (`Album`, `Neon`, `Rainbow`, `White`, `Cyan`, `Purple`, `Sunset`, `Emerald`, `Custom`). |
| 🌦️ **Weather** | Auto IP geolocation or custom city search (Open-Meteo), 4-day forecast, °C / °F toggle. |
| 📊 **System Monitor** | CPU, RAM, Network up/down, Storage disks, Battery & OS info — polls only while open so it doesn't stress over itself. |
| 🧰 **Toolbox (6-in-1)** | **Calc** (scientific expression parser), **QR Code** (offline PNG export), **File Hash** (SHA-256 / SHA-1 / MD5), **Color** (HEX/RGB/HSL), **Units** (length/mass/temp/data), **Encode** (Base64, URL, JSON Pretty/Minify, UUID, Timestamp). |
| 🔍 **OCR & Translate** | Offline Windows OCR (`Windows.Media.Ocr`) with history & export, plus one-click Google Translate (no login required). |
| 📸 **Built-in Screenshot** | Native Win32 GDI region crop or full-screen capture that **politely hides Capsule first** so it never photobombs your screenshot. Copy, Save PNG, or pipe straight to OCR. |
| 📋 **Clipboard & URLs** | Sequence-number gated history, search, pin, credit-card/API-key masking, URL copy alerts, domain blacklist, and a URL Favorites shelf. |
| 🚀 **Launcher, Files & Album** | Start Menu app launcher with pinning, fast local file search, drag-and-drop file tray, and a local photo/video album with zoom viewer, **Set Island Background**, and **Set Desktop Wallpaper**. |

---

## 🚀 Getting Started (No PhD Required)

1. Grab the latest release straight from **[GitHub Releases](https://github.com/APEXPRE123207/Capsule/releases/latest)** and pick your fighter:
   - **`Capsule.exe`** — portable standalone app, zero commitment, no unzipping required.
   - **`Capsule_2.0.0_x64-setup.exe`** — standard installer if you enjoy desktop shortcuts and Start Menu civility.
   - *(Want bleeding-edge builds between releases? Grab `capsule-windows-x64.zip` from **Actions → Build Capsule Windows Desktop App** — one single zip, no Russian nesting dolls.)*
2. On first launch, a crisp 5-step setup wizard helps you pick your music players, theme, shape (`Pill` or `Notch`), lights, and expand behavior.
3. **Controls:**
   - **Click** the idle pill to open the **Hover Bar** (or flip on hover auto-expand in Settings if you like living dangerously).
   - **Scroll down** to glide **Idle → Hover → Expanded → Full View (MaxExpand)**.
   - **Scroll up** or press **`Esc`** to retreat gracefully.
   - **Drag** anywhere in **Pill** mode (unless you locked it — yes, there's a button for that too).
   - **Quit** via the Hover Bar power icon, System Tray → **Quit Capsule**, **Settings → About → Quit Capsule**, or plain old `Alt+F4`. Zero undead background zombies.

---

## 🎛️ Complete Settings Reference (`Ctrl+F` Friendly)

Can't remember where a knob lives? Hit `Ctrl+F` below — or type directly into **Settings → Quick Nav** inside Capsule.

<details open>
<summary><b>1. Quick Nav &nbsp;·&nbsp; 2. Theme &amp; Fonts &nbsp;·&nbsp; 3. Layout &amp; Album</b></summary>

### 1. Quick Nav
| Setting | What It Does |
|---|---|
| **Search all settings…** | Live-filters every option across all sections and jumps directly to the matching page. |
| **Section Cards** | One-click overview grid into every settings category. |

### 2. Theme & Fonts
| Setting | What It Does |
|---|---|
| **Theme** (`Dark` / `Light` / `System`) | Pitch-black OLED glass, frosted light glass, or follow Windows. |
| **Accent Color** | 7 preset swatches plus a circular custom color well. |
| **Opacity** (`40% – 100%`) | Controls how see-through the island body is (100% = solid OLED black). |
| **Corner Radius** (`12px – 32px`) | Adjusts corner roundness in Pill mode. |
| **Notch Corner Style** (`Rounded` / `Concave`) | Picks rounded or concave top edges in Notch shape. |
| **Scale** (`75% – 140%`) | Scales the whole island up or down. |
| **UI Font** | Interface font (`System Default`, `Segoe UI Variable`, `Inter`, `Consolas`, `Georgia`). |
| **Lyrics Font** | Typography used in the Lyrics bar and synced lyrics panel. |
| **Animation Speed** (`Slow` / `Medium` / `Fast`) | Transition speed when morphing between island states. |
| **Spring Animations** | Enables or disables bouncy spring motion. |
| **Expanded Tab Slide Animation** | Toggles slide animation in Expanded view. |
| **MaxExpand Tab Slide Animation** | Toggles slide animation in Full View. |
| **Splash Background Color** | Backdrop color behind the transparent intro video. |
| **Custom Island Background** | Loads any local image or video (`.png`, `.jpg`, `.webp`, `.gif`, `.mp4`, `.webm`, `.mov`). |
| **Background Opacity** (`5% – 100%`) | Blends your custom background subtly or boldly. |
| **Background Blur** (`0px – 20px`) | Blurs busy wallpapers so foreground text stays readable. |
| **Video Fit** (`Cover` / `Contain`) | Crops video to fill the island or fits the whole frame. |
| **Loop Background Video** | Loops video continuously. |
| **Mute Background Video** | Keeps background video silently vibing. |

### 3. Layout & Album
| Setting | What It Does |
|---|---|
| **Overview Clock Style** (`Classic` / `Minimal` / `Gradient`) | Changes how the big clock renders on the Expanded Overview card. |
| **Expanded View Pages** | Reorder (`↑`/`↓`) or show/hide pages (`music`, `translate`, `monitor`, `ocr`; `overview` stays visible). |
| **MaxExpand Tabs** | Reorder (`↑`/`↓`) or show/hide bottom-dot tabs (`settings` stays visible). |
| **Autoplay Album Carousel** | Automatically cycles media items in the Album overview carousel. |
| **Carousel Interval** (`3s – 60s`) | Seconds each item stays visible before advancing. |
| **Default Media Filter** (`All` / `Images` / `Videos`) | Default active tab filter inside Album. |

</details>

<details>
<summary><b>4. Position &amp; Hide &nbsp;·&nbsp; 5. Behavior &amp; Perf &nbsp;·&nbsp; 6. Music &amp; Lights</b></summary>

### 4. Position & Hide
| Setting | What It Does |
|---|---|
| **Island Shape** (`Floating Pill` / `Top Notch`) | Draggable floating oval bubble, or docked flush at top-center. |
| **Lock Island Position** | Disables mouse dragging in Pill mode so you stop yeeting it across monitors. |
| **Quick Nudge (`← ↑ ↓ →`) & Reset** | Nudges the island by exactly `10px` per click or snaps back to top-center. |
| **Precise Offset (`dx` / `dy` + Apply)** | Moves the island by an exact pixel delta. |
| **Auto-Hide in Fullscreen Apps** | Automatically hides for fullscreen games and videos. |
| **Hidden Process Blacklist** | Add process names (e.g. `game.exe`, `vlc.exe`) to auto-hide when those apps are focused. |

### 5. Behavior & Perf
| Setting | What It Does |
|---|---|
| **Click to Expand** | On (default): click to expand from idle so dragging stays effortless. Off: auto-expands on hover. |
| **Auto-collapse when cursor leaves** | Shrinks Hover/Expanded back to idle/lyrics shortly after your mouse leaves. |
| **Always on Top** | Keeps Capsule floating above normal windows. |
| **Show Intro Video on Launch** | Plays the transparent startup intro (click anywhere to skip). |
| **Hover Screenshot Button** (`Area Crop` / `Full Screen`) | Action triggered by the screenshot icon on the Hover Bar. |
| **Performance Mode** | Relaxes background polling intervals to sip even less CPU. |
| **Start with Windows** | **Opt-in** auto-launch on login (off by default). |
| **Hide from Screenshots** | **Opt-in** OS content-protection flag for third-party capture tools (built-in screenshot always hides it). |
| **Global Alert Volume** (`0% – 100%`) | Internal alert sound volume. |
| **Play Sound on Notification** | Plays a cue when notifications appear. |
| **Notification Duration** (`2s – 10s`) | How long toast alerts stay visible. |
| **Reset Guide** | Replays the 5-step onboarding wizard. |

### 6. Music & Lights
| Setting | What It Does |
|---|---|
| **Enable Music Lights** | Master toggle for all audio-reactive visuals. |
| **Color Mode** | `Album` (cover art), `Neon`, `Rainbow`, `White`, `Cyan`, `Purple`, `Sunset`, `Emerald`, or `Custom`. |
| **Rotating Orbit Edge Light** | Sweeps a glowing conic highlight smoothly around the island edge. |
| **Outer Bass Halo Glow** | Pulses an outer aura driven by live audio peaks. |
| **Perimeter Contour Bars** | Optional rounded-corner equalizer bars around the full border. |
| **Ambient Breathing Wave** | Soft internal color glow pulsing gently behind content. |
| **Mini Equalizer Next to Art** | Tiny live vertical equalizer bars next to album art while playing. |
| **Spinning Circular Album Disc** | Rotates album artwork like a vinyl record while music plays. |
| **Enable Synced Lyrics (LRCLIB)** | Fetches timed lyrics automatically when a track plays. |
| **Auto-expand Lyrics Bar When Playing** | Widens the idle pill into the Lyrics bar while music plays. |
| **Auto-Translate Lyrics Line** | Enables translated lyric line display. |
| **Auto-clean Stale SMTC Sessions** | Ignores inactive sessions from closed players. |
| **Lyrics Offset** (`-5000ms` to `+5000ms`) | Shifts lyrics earlier or later to match your player. |
| **Player Whitelist + Detect** | Empty = monitor all players. Click **Detect** to pick active SMTC apps (e.g. `Spotify`). |

</details>

<details>
<summary><b>7. Weather &amp; Net &nbsp;·&nbsp; 8. Monitor &amp; OCR &nbsp;·&nbsp; 9. Clipboard &amp; URL &nbsp;·&nbsp; 10. Shortcuts &nbsp;·&nbsp; 11. About</b></summary>

### 7. Weather & Net
| Setting | What It Does |
|---|---|
| **Temperature Unit** (`°C` / `°F`) | Toggles Celsius or Fahrenheit everywhere. |
| **Location Priority** (`IP Auto` / `Custom City`) | Prefers automatic IP detection or your pinned city. |
| **Search City / Use Automatic Location** | Finds a city via Open-Meteo geocoding, or resets to auto lookup. |
| **Request Timeout** (`5s – 30s`) | Wait limit for lyrics, weather, and translation requests. |

### 8. Monitor & OCR
| Setting | What It Does |
|---|---|
| **Monitor Refresh Interval** (`1.0s – 5.0s`) | How fast CPU/RAM/Network/Disk numbers update while Monitor is open. |
| **CPU / Memory / Disk Bar Colors** | Customizes each metric's progress bar color. |
| **Default OCR Language** | Pre-selects Windows OCR language (`auto` or e.g. `en-US`). |
| **Translate Source Default** | Default source language in Translate (`auto` or specific code). |
| **Translate Target Default** | Default target language in Translate. |

### 9. Clipboard & URL
| Setting | What It Does |
|---|---|
| **Track Clipboard History** | Enables/pauses local text clipboard recording. |
| **Max Saved Records** (`20 – 200`) | Rolling cap on stored clipboard entries. |
| **Auto-collapse after copying item** | Closes Full View automatically after re-copying an entry. |
| **Mask Credit Cards & API Keys** | Auto-masks Luhn-valid cards and secret-looking tokens behind a reveal button. |
| **Clipboard URL Monitor** | Toasts when you copy an HTTP(S) URL. |
| **Ignored URL Domains** | Add domains (like `localhost`) to skip URL alerts. |

### 10. Shortcuts
Click any box, press your combo (e.g. `Ctrl+Shift+H`), or hit **`×`** to clear:

| Shortcut | Default | What It Does |
|---|---|---|
| **Show / Hide Island** | `Alt+Space` | Toggles Capsule visibility globally. |
| **Quit Capsule** | Unassigned | Exits Capsule cleanly on the spot. |
| **Reset Position** | Unassigned | Snaps the island back to top-center. |
| **Area Screenshot** | Unassigned | Launches built-in screenshot capture (auto-hides Capsule). |
| **Open Clipboard History** | Unassigned | Opens Capsule directly to Clipboard. |
| **Toggle Pill / Notch** | Unassigned | Flips between Pill and Top Notch. |
| **Toggle UI State Lock** | Unassigned | Locks/unlocks auto-collapse on mouse leave. |
| **Play / Pause Media** | Unassigned | Controls playback on the active SMTC player. |
| **Next Track** | Unassigned | Skips to the next song. |

### 11. About
| Button | What It Does |
|---|---|
| **Open Data Folder** | Opens `%APPDATA%\com.apexpre.capsule2\` (`settings.json`, `clipboard.json`, `ocr_history.json`). |
| **Restart Capsule** | Restarts the app cleanly. |
| **Quit Capsule** | Closes immediately. Zero zombies. |

</details>

---

## 📁 Repository Layout

- **Root (`main`):** Current **Capsule (v2.0.0)** — actively maintained.
- **[`v1(not maintained)/`](./v1(not%20maintained)):** Archived legacy v1 snapshot kept around purely for nostalgia.
- **Branch `version-1.0`:** Frozen copy of v1 before v2 took the wheel.

## 🛠️ Building From Source

```powershell
# UI preview in your browser (no Rust/MSVC needed, built-in sample data)
npm install
npm run dev
```

Open `http://localhost:1420` to explore every screen live.  
For the native Windows `.exe` and installer, push to `main` or trigger **Actions → Build Capsule Windows Desktop App** (and swap the commented block in [`.github/workflows/build.yml`](./.github/workflows/build.yml) if you ever want to build v1).

---

<div align="center">

<sub><b>MIT License</b> · Copyright © 2026 Soumyadip Chakrabarti (APEXPRE123207)</sub>

<br />

*May your RAM stay low, your lyrics stay synced, and your screenshots stay blissfully photobomb-free.* ✨

</div>
