# 🐌 SnailBuddy

> **A pixel art snail desktop pet powered by AI — skates along your screen, chats with you, and needs your love.**

![Platform](https://img.shields.io/badge/platform-Windows%20%7C%20macOS%20%7C%20Linux-blue?style=flat-square)
![License](https://img.shields.io/badge/license-MIT-green?style=flat-square)
![Built with](https://img.shields.io/badge/built%20with-Electron-47848F?style=flat-square&logo=electron)

---

## 🤔 What is SnailBuddy?

SnailBuddy is a **pixel art desktop companion** that lives at the bottom of your screen — riding a skateboard, leaving a little wind trail, and quietly keeping you company while you work.

Inspired by classic Tamagotchi pets and the era of desktop buddies, SnailBuddy is powered by modern AI. Your snail has **needs**: it gets hungry, tired, and sad if you ignore it. It has **opinions**: it will randomly send you messages based on its current mood. And it has **vision**: you can screenshot any region of your screen and ask your snail about it.

Under the hood, SnailBuddy talks to an LLM — either a **local Ollama model** (completely offline, no API key needed) or the **Anthropic Claude API** for cloud-powered conversations. Your snail's personality, mood, and Tamagotchi stats are all baked into every prompt.

It's Gary. But he lives on your computer now.

---

## 📸 Screenshots

> 📸 Screenshots coming soon

---

## ✨ Features

- 🛹 **Skates along the bottom of your screen** with a smooth wind trail animation
- 🐌 **Pixel art Gary-inspired snail character** with charm and personality
- 💬 **Chat with your snail** powered by a local LLM (Ollama) or Claude API
- 📷 **Screenshot any region** of your screen and ask your snail about it
- 🏠 **Works fully offline** with Ollama — no API key, no internet required
- ☁️ **Optional Anthropic Claude API** for cloud-powered responses
- 🍓 **Tamagotchi system** — feed, pet, and keep your snail happy or face the consequences
- ⚡ **Mood-based behavior** — your snail slows down when tired, complains when hungry
- 💨 **Periodic AI messages** — your snail randomly says things based on its current mood
- 🎨 **Pastel pixel art aesthetic** with a terminal-style chat UI

---

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) **18+**
- [Git](https://git-scm.com/)
- One of the following LLM backends (see below):
  - [Ollama](https://ollama.com/) for local, offline use
  - An [Anthropic API key](https://console.anthropic.com/) for Claude

---

### 📦 Clone & Install

```bash
# Clone the repository
git clone https://github.com/your-username/snailbuddy.git
cd snailbuddy

# Install dependencies
npm install

# Start SnailBuddy
npm start
```

---

### 🏠 Run Mode 1 — Ollama (Local, Fully Offline)

No API key needed. Your snail lives entirely on your machine.

**Step 1 — Install Ollama**

Download and install Ollama from [https://ollama.com](https://ollama.com), then start the server:

```bash
ollama serve
```

**Step 2 — Pull a model**

For text-only chat:
```bash
ollama pull llama3.2
```

For chat **with vision** (screenshot analysis):
```bash
ollama pull llava
```

**Step 3 — Configure SnailBuddy**

Open SnailBuddy settings and set:
- **Provider:** `Ollama`
- **Model:** `llama3.2` or `llava`
- **Ollama URL:** `http://localhost:11434` (default)

---

### ☁️ Run Mode 2 — Anthropic Claude API

For a more capable snail powered by Claude.

**Step 1 — Get an API key**

Visit [console.anthropic.com](https://console.anthropic.com), create an account, and generate an API key.

**Step 2 — Configure SnailBuddy**

Open SnailBuddy settings and set:
- **Provider:** `Anthropic`
- **API Key:** your key from the Anthropic console
- **Model:** `claude-3-5-haiku-20241022` (fast) or `claude-opus-4-5` (powerful)

---

## 🎮 Usage

| Action | What it does |
|---|---|
| **Click the snail** | Opens the chat window |
| **📷 button** | Click and drag to capture a screen region, then ask your snail about it |
| **Hover over the snail** | Shows the stats bar (hunger / happiness / energy) |
| **🍓 Feed button** | Increases hunger stat, snail does a happy animation |
| **🤚 Pet button** | Increases happiness stat, snail wiggles |
| **Settings ⚙️** | Configure LLM provider, model, API key, and snail speed |

---

## ⚙️ Configuration

All settings are accessible from the in-app Settings panel (⚙️ icon).

| Setting | Description | Default |
|---|---|---|
| `provider` | LLM backend to use (`ollama` or `anthropic`) | `ollama` |
| `model` | Model name for the selected provider | `llama3.2` |
| `apiKey` | Anthropic API key (only required for Anthropic provider) | *(empty)* |
| `ollamaUrl` | Base URL for the Ollama server | `http://localhost:11434` |
| `snailSpeed` | Skateboard speed in pixels per second | `60` |
| `messageInterval` | How often the snail sends unprompted messages (seconds) | `120` |
| `alwaysOnTop` | Keep SnailBuddy above all other windows | `true` |

---

## 🧠 LLM Providers

| Provider | Cost | Vision | Privacy | Setup |
|---|---|---|---|---|
| **Ollama (Local)** | Free | ✅ with `llava` | 🔒 100% local | Install Ollama + pull a model |
| **Anthropic Claude** | Pay-per-use | ✅ | ☁️ Cloud | API key from console.anthropic.com |

---

## 🔨 Building from Source

To build a distributable package for your platform:

```bash
npm run build
```

Output will be placed in the `dist/` folder. Electron Builder handles packaging for Windows (`.exe`), macOS (`.dmg`), and Linux (`.AppImage`).

---

## 🗺️ Roadmap

- [x] Pixel art snail character
- [x] Skateboard + wind animation
- [x] Tamagotchi system (hunger / happiness / energy)
- [x] Dual LLM backend (Ollama + Anthropic)
- [x] Screen capture & vision support
- [ ] Snail mood sprites (happy, sleeping, busy)
- [ ] Multiple snail skins
- [ ] Auto-start on login
- [ ] SnailBuddy Cloud (managed API service — no setup required)
- [ ] Mobile companion app

---

## 🤝 Contributing

Contributions are welcome! Here's how to get started:

1. **Fork** the repository
2. **Create a branch** for your feature or fix:
   ```bash
   git checkout -b feature/my-cool-feature
   ```
3. **Make your changes** and commit them:
   ```bash
   git commit -m "feat: add my cool feature"
   ```
4. **Push** to your fork:
   ```bash
   git push origin feature/my-cool-feature
   ```
5. **Open a Pull Request** — describe what you changed and why

Please keep PRs focused and include screenshots or recordings for any visual changes. Be kind to the snail.

---

## 📄 License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.

---

<p align="center">Made with 🐌 and too much caffeine</p>
