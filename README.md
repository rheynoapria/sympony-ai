<div align="center">

<img src="brand/banner.png" alt="Sympony, the Desktop AI Companion: all your apps, in symphony, right in your notch" width="100%" />

<br />

# Sympony

**Your desktop notch AI companion — local-first Pony assistant (MCP, Skills, Eyes & Hands, Custom Widget Creator), offline Indonesian-first voice dictation, 25 OLED modules, and unlimited animated Custom Widgets in Rust.**

<p>
  <a href="https://sympony.enlabs.my.id"><img src="https://img.shields.io/badge/Portal-sympony.enlabs.my.id-7c5dfa?style=for-the-badge" alt="Sympony Portal" /></a>
  <a href="https://github.com/rheynoapria/sympony-ai/projects"><img src="https://img.shields.io/badge/Roadmap-Live%20Board-9333ea?style=for-the-badge" alt="Sympony Public Roadmap" /></a>
  <a href="https://github.com/rheynoapria/sympony-ai/releases"><img src="https://img.shields.io/github/v/release/rheynoapria/sympony-ai?include_prereleases&label=Release&style=for-the-badge&color=4361ff" alt="Latest Release" /></a>
  <a href="https://github.com/rheynoapria/sympony-ai/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/rheynoapria/sympony-ai/ci.yml?branch=beta&label=CI&style=for-the-badge" alt="CI Status" /></a>
  <img src="https://img.shields.io/badge/macOS-Signed%20%26%20Notarized-000000?style=for-the-badge&logo=apple&logoColor=white" alt="macOS Signed & Notarized" />
  <img src="https://img.shields.io/badge/Windows%2010%2F11-x64-0078D4?style=for-the-badge&logo=windows&logoColor=white" alt="Windows 10/11 x64" />
  <img src="https://img.shields.io/badge/Linux-Roadmap-1f1f27?style=for-the-badge&logo=linux&logoColor=white" alt="Linux Roadmap" />
  <img src="https://img.shields.io/badge/Rust-Tauri%202-f74c00?style=for-the-badge&logo=rust&logoColor=white" alt="Rust + Tauri 2" />
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-GPL--3.0--only-4ade80?style=for-the-badge" alt="License GPL-3.0-only" /></a>
</p>

<p>
  <a href="#-meet-pony--your-notch-ai-companion">Meet Pony</a> •
  <a href="#-custom-widgets--animated-oled-companions">Custom Widgets</a> •
  <a href="#-voice-v1--on-device-indonesian-first-dictation">Offline Voice</a> •
  <a href="#-25-oled-notch-modules">Notch Modules</a> •
  <a href="#-platform-support">Platforms</a> •
  <a href="https://github.com/rheynoapria/sympony-ai/projects">Roadmap</a> •
  <a href="#-security--privacy-by-design">Security</a> •
  <a href="#-getting-started">Build from Source</a>
</p>

</div>

---

## Why Sympony?

Most desktop notch utilities stop at media controls or file shelves. **Sympony** turns the top of your screen into a pure OLED (`#000`) command center powered by a native Rust + Tauri 2 backend — combining a **local-first AI companion (Pony)**, **on-device speech-to-text**, **YouTube video mode**, **25 built-in productivity modules**, and an extensible **Custom Widgets & Animated OLED Pet engine** in one lightweight desktop app.

> **Open Source & 100% Self-Contained**
> This open-source repository ships with **no hardcoded cloud AI backend or hosted Sympony AI connection**. Pony connects directly to **your own local CLI agents** (Claude Code, Codex, Gemini CLI, etc.) or **any OpenAI-compatible server you control** (Ollama, LM Studio, or your own gateway). Any hosted Sympony AI endpoint exists solely in official Enlabs release bundles and is never embedded in source builds.

---

## ✨ Meet Pony — Your Notch AI Companion

**Pony** lives right inside your desktop notch — peeking below in **Classic** or interactive **Swing** style, or detached in a resizable **Floating Pony Chat** companion window — with expressive moods, streaming answers, collapsible thinking timelines, and mid-run steering, without vendor lock-in.

<table>
<tr>
<td width="50%" valign="top">

### 🧠 Bring Your Own Brain
- **Any OpenAI-Compatible Server** — Point Pony (and Translate) at Ollama, LM Studio, or your own OpenAI-compatible API server with full SSE streaming, automatic retries, and prompt-cache-friendly turn layout.
- **Local Coding CLIs** — Drive Claude Code, Codex, Gemini CLI, Qwen Code, OpenCode, Antigravity, Hermes, or Paseo directly from the notch on both macOS and Windows.
- **Floating Pony Chat, Mode Selector & Inline Images** — Detach chat into an always-on-top floating window (`macOS` & `Windows`) with shared live history, switch smoothly between **Chat**, **Creator**, and **Auto UI** modes, view inline chat images with a Quick Look lightbox, and steer Pony mid-run without cancelling work.

</td>
<td width="50%" valign="top">

### 🧩 Skills, Memory & MCP Tools
- **Agent Skills (`agentskills.io`)** — Standard `SKILL.md` folders in `~/.sympony/skills/` with built-in routines (`plan-my-day`, `wrap-up`, `focus-session`), inline editor, and zip import/export.
- **Transparent Memory** — Readable, editable facts in `~/.sympony/memory.json` plus semantic `recall` across past conversations.
- **External MCP Servers** — Connect **stdio** and **Streamable HTTP** MCP servers, plus sandboxed **QuickJS Code Mode** for large toolkits.

</td>
</tr>
<tr>
<td width="50%" valign="top">

### 👁️ Eyes & Hands *(Opt-in)*
- **Screen Reading (`screen_read`)** — Inspects the active window through native Accessibility APIs (including Chromium/Electron) with on-device OCR fallback for unlabeled UIs.
- **Checked UI Automation (`screen_do`)** — Accessibility-first actions with a live aurora edge glow, Pony cursor overlay, and **Routine Replay** that learns and replays multi-step workflows.
- **Ask Other AIs (`ask_ai`)** — Delegate prompts to Claude, ChatGPT, or Gemini in your browser or desktop app and receive answers straight in your notch without losing focus.

</td>
<td width="50%" valign="top">

### 🪪 Human-in-the-Loop Notch Cards
- **Coding Agent Hooks** — Answer agent questions and approve tool permissions from Claude Code or Paseo directly from the closed notch.
- **Scoped Commands & Files *(Opt-in)*** — Approval cards for shell/file actions with conservative read-only auto-run and strict secret protection.
- **Scheduled Briefs** — Automated morning/evening summaries delivered quietly to your notch.

</td>
</tr>
</table>

---

## 🎙️ Voice V1 — On-Device Indonesian-First Dictation

Fast, private dictation engineered for **Indonesian & Indonesian–English code-switching**, running 100% locally on-device:

- **Hybrid Dual-Engine Pipeline**
  - **Live Partials:** `Zipformer2-id` int8 streaming (`sherpa-onnx`) for instant real-time captions in the notch pill.
  - **Accurate Final Pass:** `Qwen3-ASR-0.6B` (or optional `1.7B` on ≥16 GB machines) accelerated via **Metal** on Apple Silicon (`transcribe-cpp`), with CPU fallback.
- **Deterministic Indonesian Post-Processing** — Phonetic vocabulary correction guarded by Indonesian (`hunspell-id`) & English (`SCOWL`) dictionaries, KBBI spelling normalization, spoken punctuation, dates/units/emails, `di-` prefix joining, and your own custom dictionary (`~/.sympony/dictionary.json`).
- **One Key, Two Modes** — Hold your dictation key while focused in any text field to dictate directly (preserving your clipboard cleanly); press it anywhere else to speak straight to **Pony** with active window context attached.

---

## 🎛️ 25 OLED Notch Modules

Swipe, scroll, or pick from the floating menu notch to switch across built-in and custom modular widgets — styled in pure OLED Black (`#000`), Liquid Smoked Crystal **Glass**, or custom **Color** themes with 18 module layout presets:

| Category | Modules |
|---|---|
| **AI & Voice** | **Pony Assistant** (notch & floating chat, Creator Mode, skills, memory, briefs) • **Translate** (multi-provider LLM translation) • **AI Usage** (Claude & Codex plan limits) • **Voice Dictation Pill** |
| **Media & Focus** | **Home** (Now Playing, album-art ambient waves, **YouTube Video Mode & Floating PiP**, mirror) • **Pomodoro** (focus timer, stopwatch, ambient sounds) • **Teleprompter** (camera-aligned scrolling script) • **Radio** (Radio Browser streams) |
| **Tasks & Time** | **Calendar** (monthly events, local & Google Calendar sync) • **Todo** (tasks with trash/restore & optional Google Tasks sync) • **Notes** (quick scratchpad) • **World Clock** (meeting planner) • **Day Progress** • **Prayer Times** (countdown & adhan) |
| **System & Dev** | **Shelf** (drag-and-drop file tray, Drop Actions, Share & drag-out) • **Control** (volume, audio I/O, brightness, Wi-Fi, Bluetooth, Focus, Color Picker) • **System** (CPU, RAM, disk, network) • **GitHub** (PR review queue) • **Feed & RSS** (with streaming Pony summaries) • **Bluetooth / Speed Test** (Cloudflare) • **Notifications** • **Launcher** • **Bookmarks** • **Weather** (Open-Meteo) • **Health & Screen Time** |

---

## 🎨 Custom Widgets & Animated OLED Companions

Go beyond the 25 built-in modules by creating your own local OLED notch widgets and interactive desktop pets — **with zero coding and zero risk to built-in modules** (currently shipping in Beta `v0.3.0-beta.1+` for macOS & Windows):

<table>
<tr>
<td width="50%" valign="top">

### ✨ Pony Creator Mode & Live Chat Previews
- **Describe It, Watch It Live** — Switch Pony's composer mode selector (`Chat` / `Creator` / `Auto UI`) to **Creator**, ask for any widget (*"make me an animated pixel Tamagotchi pet I can feed"*, *"daily habit tracker"*, *"Bitcoin price pulse"*), and test the interactive OLED preview right inside chat before installing.
- **Hot-Reload Into Your Notch** — Saved custom widgets register straight into your notch carousel, Dashboard grid, and Module Styling Library with zero restarts.

</td>
<td width="50%" valign="top">

### 🐾 Declarative OLED Animation Engine
- **Pixel-Art & Vector Sprites** — Render crisp Retina `<canvas>` multi-frame pixel-art and whitelisted SVG `sprite` nodes inside pure-OLED cards with zero `eval()`.
- **Motion, Particles & State** — 8 GPU-composited motion presets (`walk`, `bounce`, `float`, `breathe`, `wiggle`, `spin`, `pulse`, `shake`), stage-anchored particle bursts (`hearts`, `sparkles`, `stars`, `confetti`, `zzz`, `water`), passive local `tick` timers, compound `multi` actions, `sparkline`, `barChart`, `tabs`, and semantic progress bars.

</td>
</tr>
<tr>
<td width="50%" valign="top">

### 🖥️ Settings → Custom Modules Preview Studio
- **Live Interactive OLED Stage** — Dedicated top-level **Custom Modules** sidebar studio in Settings to test widgets across **Dashboard**, **Full Notch**, and simulated **Closed Pill (`view.pill`)** modes before or after installing.
- **Pin to Closed Notch** — Pin any custom widget (like your Tamagotchi pet or live crypto price) to the closed notch Live Activity pill.

</td>
<td width="50%" valign="top">

### 📦 Starter Templates, Sharing & Sandbox
- **1-Click Starter Templates** — Try **Mochi Pet** (animated pixel Tamagotchi), **Daily Habits**, and **Crypto Pulse** right out of the box.
- **Shareable `.symponypack.json` & Hardened Proxy** — Export/import custom widgets safely across macOS & Windows; HTTPS fetches run through an SSRF-safe proxy with **explicit per-domain approval**, OS Keychain secret bindings, and automatic domain disarm on pack or backup import.

</td>
</tr>
</table>

---

## 🌍 Platform Support

Sympony is designed from day one as a **multi-platform desktop notch** using clean OS abstraction traits (`crates/platform`) and a shared pure-Rust service layer (`crates/services`):

| Platform | Status | Backend & Packaging |
|---|---|---|
| **macOS** *(11.0+, Apple Silicon)* | ✅ **Stable & Beta** | Native `objc2` FFI, Accessibility, CoreAudio, Apple Vision OCR, Metal STT, Developer ID Signed & Notarized `.dmg` + In-App Auto-Updater (`darwin-aarch64`) |
| **Windows** *(Windows 10/11, x64)* | ✅ **Stable & Beta** | Native Win32/WinRT notch, Fullscreen DWM Cloak & frosted/app-coloured AppBar strip, per-monitor DPI, GSMTC media + YouTube video/PiP (Chrome, Edge, Brave, Vivaldi & **Firefox**), Core Audio, WMI brightness, Wi-Fi (`wlanapi`), Bluetooth audio, Color Picker, System/Notifications (with pictures & Telegram hint)/Calendar (incl. New Outlook)/Radio/Voice, Pony Eyes & Hands (UI Automation + Vision/OCR) & Commands/Files (Git Bash/PowerShell), Drop Actions, Shelf Share/Drag & Thumbnails, Backup, Skills, Launch at Login, NSIS `.exe` installer + Auto-Updater (`windows-x86_64`) |
| **Linux** *(Wayland / X11)* | 🚧 **Planned** | Shared `crates/services` & `crates/voice` ready; implementing `crates/platform` Linux backend + `.deb` / `.rpm` / `.AppImage` |

Contributions toward the **Linux** `crates/platform` backend and ongoing cross-platform polish are very welcome!

---

## 🛡️ Security & Privacy by Design

Sympony interacts with powerful OS capabilities only when you explicitly opt in, backed by defense-in-depth safeguards (see [SECURITY.md](SECURITY.md)):

- **Opt-In High-Privilege Features** — Shell/File tools (`ponyExec`), Screen Reading (`ponyEyes`), UI Automation (`ponyHands`), Ask AI (`ponyAskAi`), and external MCP servers are **disabled by default** and automatically **disarmed on backup import**.
- **Sandboxed Custom Modules** — User-created OLED widgets run on a zero-`eval()` declarative UI & sprite renderer with an SSRF-safe HTTPS proxy requiring explicit per-domain approvals, Keychain secret bindings, and automatic `customModApprovedDomains` disarm on both `.symponypack.json` and backup import.
- **Per-Turn Taint Tracking** — Reading untrusted external content (web pages, screen contents, external AI responses, or outside MCP results) taints the current turn so every command, file tool, memory write, and skill edit requires explicit confirmation on a card — **even in YOLO mode**.
- **Credential & Config Protection** — Home-anchored AI CLI credentials, `.ssh`, `.aws`, `.gnupg`, Keychains/Credential Manager, shell startup profiles, LaunchAgents/Startup keys, and Sympony's own secrets are guarded across symlink resolution, `..` normalization, and compound commands on both macOS and Windows.
- **Privacy Guards for Eyes & Voice** — Password managers, 2FA authenticators, secure password fields, and OS Secure Input are strictly excluded from screen reading and clipboard pasting; OCR snapshots stay in memory or private auto-deleted temp files.
- **Hardened Runtime & Scoped Permissions** — Minimal OS entitlements, `0600` data files / `0700` directories, scrubbed stdio MCP environments, constant-time token verification + CSRF headers on the local phone bridge, and SSRF-checked HTTP redirects.

---

## 🏗️ Architecture

```mermaid
flowchart LR
  subgraph UI["Frontend"]
    Notch["Notch & Modules<br/>(Plain HTML/JS · Pure OLED)"]
    Settings["Settings & Onboarding<br/>(Vite + React + Tailwind)"]
  end

  subgraph Core["Rust Backend (Tauri 2 Workspace)"]
    Tauri["src-tauri<br/>(Windowing, IPC, MCP, Watchers)"]
    Services["crates/services<br/>(Pure Unit-Tested Logic & Brain)"]
    Voice["crates/voice<br/>(Zipformer2 + Qwen3-ASR + ID NLP)"]
    Platform["crates/platform<br/>(Cross-Platform OS Traits · macOS & Windows)"]
    Contract["crates/contract<br/>(Typed IPC Surface & Parity)"]
  end

  Notch <-->|Tauri IPC / Events| Tauri
  Settings <-->|Tauri IPC / Events| Tauri
  Tauri --> Services
  Tauri --> Voice
  Tauri --> Platform
  Services -.-> Contract
```

| Path | Role |
|---|---|
| `src-tauri/` | Tauri 2 application shell, window management, IPC command/service wiring, MCP host, OS helpers |
| `crates/services/` | Pure, unit-tested business logic (Pony engine, MCP client, QuickJS code mode, security guards, services) |
| `crates/voice/` | Offline Indonesian-first hybrid STT engine, phonetic post-corrector, KBBI normalizer, and eval harness |
| `crates/platform/` | Cross-platform OS traits (`Trigger`, `Capture`, `Insert`, `Secrets`, `Location`, `AX`) and native bindings |
| `crates/contract/` | Frontend–backend IPC contract definition and parity verification (`216/216`) |
| `frontend/` | Lightweight, zero-bundler OLED notch UI, Pony character canvas, 25 built-in tabs, and declarative Custom Widgets engine |
| `settings-ui/` | Modern React + TypeScript Settings, Onboarding & Custom Modules Studio UI (built via Bun into `frontend/settings-dist/`) |

---

## 🚀 Getting Started

### Download & Per-OS In-App Auto-Updates

Download the installer for your OS automatically at **[sympony.enlabs.my.id](https://sympony.enlabs.my.id)** (auto-detects macOS & Windows) or directly from **[GitHub Releases](https://github.com/rheynoapria/sympony-ai/releases)**:

- **macOS (`darwin-aarch64`):** Apple Developer ID signed & notarized `.dmg` installer (Stable & Beta).
- **Windows (`windows-x86_64`):** NSIS `_x64-setup.exe` installer for Windows 10/11 x64 (Stable & Beta, updater-signed).
- **Dual-Channel Per-OS Auto-Updater:**
  - **Stable channel (`vX.Y.Z`):** Everyday releases built from `main`.
  - **Beta channel (`vX.Y.Z-beta.N`):** Early preview builds cut from `beta`. Opt in anytime via **Settings → About & Updates → Watch Beta updates** — each OS receives independent notifications only when a signed binary for its platform (`darwin-aarch64` or `windows-x86_64`) ships, installs in-place automatically, and graduates Beta users smoothly to Stable when Stable ships.

### Prerequisites

- **Rust** stable toolchain (`rustup`)
- **Bun** (`curl -fsSL https://bun.sh/install | bash`)
- **macOS:** macOS 11.0+ & Xcode Command Line Tools (`xcode-select --install`)
- **Windows:** Windows 10/11 (x64), Visual Studio Build Tools (C++ workload), WebView2 Runtime, Python 3, and Git Bash (for `release/build.sh`)

### Run in Development

```bash
# 1. Clone the repository
git clone https://github.com/rheynoapria/sympony-ai.git
cd sympony-ai

# 2. Install & build the Settings UI
bun install --cwd settings-ui --frozen-lockfile
bun run --cwd settings-ui build

# 3. Launch Sympony in dev mode
cargo tauri dev
```

### Build & Install Locally

```bash
# macOS — Optional (recommended once): create a stable local code-signing identity
# so macOS preserves Accessibility / Mic / Screen Recording permissions across rebuilds
./tools/make-cert.sh

# macOS — Build release .app and install to /Applications/Sympony.app
./install.sh

# macOS (.dmg) or Windows (NSIS .exe, run in Git Bash) — Build installer into release/out/<version>/
./release/build.sh
```

> [!TIP]
> **Optional Setup:**
> - **Google Tasks Sync:** Follow [docs/google-oauth-setup.md](docs/google-oauth-setup.md) to supply your own desktop OAuth credentials in `.signing/oauth.env`.
> - **Local AI Server / Testing:** Point **Settings → Pony → Brain** to Ollama, LM Studio, or any OpenAI-compatible URL — or test locally with `bun tools/mock-ai-router.ts`.

### Running Tests

```bash
cargo test --workspace
cargo run -q -p services --bin parity
bun test --cwd settings-ui
bun test ./frontend/tests
```

---

## 🙌 Contributors & Credits

Special thanks to everyone helping bring Sympony to every desktop:

- **Ery Rivaldi ([@mrerren](https://github.com/mrerren))** — **Windows Port, Floating Video Mode & Pony Peek Swing** (`crates/platform` Win32/WinRT backend, per-monitor DPI notch, Fullscreen DWM Cloak & frosted/app-coloured AppBar strip, GSMTC Music & YouTube video tracking across Chromium & Firefox, Floating PiP video window, Control Center Sound/Wi-Fi/Bluetooth/Brightness/Focus/Color Picker, System/Notifications with pictures/Calendar & New Outlook/Radio/Voice, Pony Eyes & Hands + Commands & Files, Drop Actions, Shelf Share/Drag & Thumbnails, Backup, Skills, AI CLI PATH, Launch at Login, WebView2 fixes, and Pony Peek Swing).

---

## 🤝 Contributing & Licensing

- **Contributing:** See [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines, branch targeting (`beta` vs `main`), and the PR verification checklist.
- **Changelog & Releases:** See [CHANGELOG.md](CHANGELOG.md) for version history and [docs/RELEASING.md](docs/RELEASING.md) for our SemVer & dual-channel release standard.
- **Security Policy:** See [SECURITY.md](SECURITY.md) for vulnerability reporting and our local-privilege security model.
- **Third-Party Notices:** See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) for dictionary, model, icon, and library attributions.
- **License:** Distributed under the **GNU General Public License v3.0 only (`GPL-3.0-only`)**. See [LICENSE](LICENSE) for details.

---

<div align="center">
  <a href="https://enlabs.my.id">
    <img src="brand/enlabs.svg" alt="Enlabs" width="28" height="28" />
  </a>
  <br />
  <sub><strong>Sympony</strong> is a product of <a href="https://enlabs.my.id"><strong>Enlabs</strong></a> · Copyright © 2026 Enlabs</sub>
</div>
