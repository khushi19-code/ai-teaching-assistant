<div align="center">

# 🎓 AI Teaching Assistant

### Voice-powered classroom companion for government school teachers in Haryana

A **voice-first** AI co-pilot for the classroom smart board. Teachers speak naturally in
**Hindi, English or Hinglish** — the assistant listens, explains concepts simply, draws a
visual on the board, reads it aloud, and generates quizzes, all **hands-free**.

Built with **React + Vite + TailwindCSS** on the front and **FastAPI** on the back. It runs on
**OpenAI GPT‑4.1 / Whisper / TTS**, **or a 100% free stack** (Groq + edge‑tts) — your choice.

> ### 🆓 No OpenAI key? Run it free.
> The backend works with **any OpenAI‑compatible provider**. The recommended **free** setup:
> - **LLM + Speech‑to‑Text → [Groq](https://console.groq.com/keys)** — free, **no credit card**, OpenAI‑compatible, hosts **Whisper**. (One free API key.)
> - **Text‑to‑Speech → `edge-tts`** — Microsoft Edge neural voices, **no key, no account**, Hindi/Indian‑English voices.
>
> So you need **only one free Groq key** — TTS needs nothing. See [Free Setup](#-free-setup-no-openai-key) below.

</div>

---

## 📑 Table of Contents

1. [Overview](#-overview)
2. [Features](#-features)
3. [Architecture](#-architecture)
4. [Tech Stack](#-tech-stack)
5. [Free Setup (No OpenAI Key)](#-free-setup-no-openai-key)
6. [Project Structure](#-project-structure)
7. [Installation](#-installation)
8. [Environment Variables](#-environment-variables)
9. [Running Locally](#-running-locally)
10. [API Reference](#-api-reference)
11. [How It Works](#-how-it-works)
12. [Keyboard Shortcuts](#-keyboard-shortcuts)
13. [Deployment](#-deployment)
14. [Screenshots](#-screenshots)
15. [Future Improvements](#-future-improvements)

---

## 🌟 Overview

The **AI Teaching Assistant** turns any laptop + projector into an interactive smart board.
A teacher taps the microphone (or presses <kbd>Space</kbd>) and says something like:

> _“Explain Photosynthesis to Class 8”_  → a simple **Hinglish** explanation appears, an
> animated diagram is drawn, and the explanation is spoken aloud.

> _“Create a 5 question science quiz”_ → a beautiful MCQ quiz appears with read‑aloud
> questions, navigation, answer reveal and live scoring.

It is designed to **feel like a polished classroom assistant, not a chatbot** — large fonts,
large buttons, high contrast, minimal distractions, and everything reachable by voice.

Two required capabilities are implemented end‑to‑end:

| # | Feature | What the teacher does | What the assistant does |
|---|---------|------------------------|--------------------------|
| 1 | **Live Concept Simplification** | _“Explain gravity”_ | Transcribes → understands → explains in simple Hinglish → draws a diagram → speaks it aloud |
| 2 | **Voice‑Triggered Quiz Generation** | _“Make a quiz”_ | Generates MCQs → reads them aloud → displays beautifully → next/prev/reveal → scores attempts |

---

## ✨ Features

### Core
- 🎙️ **Voice‑first** — record a command, Whisper transcribes it, GPT acts on it.
- 🧭 **Automatic intent detection** — every request is classified as `EXPLAIN`, `QUIZ` or `UNKNOWN`.
- 📖 **Hinglish explanations** — conversational, age‑appropriate, **under 250 words**, with key points.
- 🖼️ **Dynamic educational diagrams** — reusable React SVG/HTML components (no DALL·E), chosen automatically per topic.
- 📝 **Interactive quizzes** — MCQs, previous/next, reveal answer, restart, progress bar, live score & results screen.
- 🔊 **OpenAI TTS for everything** — explanations, questions and answers are spoken (no browser speech synthesis). Mute anytime.
- 🗂️ **Session history sidebar** — reopen previous explanations and quizzes.

### Classroom & UX polish
- 🧑‍🏫 Smart‑board‑optimised: large fonts, large buttons, high contrast, fully responsive.
- 🌗 **Dark mode** + 🖥️ **Fullscreen classroom mode**.
- ⌨️ **Keyboard shortcuts** for hands‑free control.
- 📄 **Download as PDF** (explanation handout / quiz with answer key) — jsPDF, lazy‑loaded.
- 📋 **Copy transcript / explanation** to clipboard.
- 🧯 **Friendly error handling** for network failure, no microphone, API timeout, invalid model output, missing API key.
- ⏳ **Rich loading states** — animated mic, listening, transcribing, thinking, generating, speaking.

---

## 🏗 Architecture

```
                         ┌──────────────────────────────────────────────┐
                         │                FRONTEND (React)              │
                         │                                              │
   🎤 Teacher speaks ──▶ │  MicButton → useRecorder (MediaRecorder)     │
                         │       │                                      │
                         │       ▼  audio blob                          │
                         │  services/api.ts ───────────────┐            │
                         │       ▲                          │           │
                         │  AppContext (state machine)      │           │
                         │   • status / view                │           │
                         │   • history (localStorage)       │           │
                         │       │                          │           │
                         │  ExplanationView / QuizView      │           │
                         │   • DiagramRenderer (SVG)        │           │
                         │   • useTextToSpeech (audio)      │           │
                         └───────┼──────────────────────────┼───────────┘
                                 │ HTTP (Vite proxy /api,/tts)│
                         ┌───────▼──────────────────────────▼───────────┐
                         │                BACKEND (FastAPI)             │
                         │                                              │
                         │  POST /api/transcribe ─▶ Whisper             │
                         │  POST /api/assistant  ─▶ intent → explain/quiz│
                         │  POST /tts            ─▶ OpenAI TTS (mp3)     │
                         │                                              │
                         │  routes → services → prompts → OpenAI        │
                         │  models (Pydantic)  utils (errors, json)     │
                         └───────────────────────┬──────────────────────┘
                                                 │
                                          ┌──────▼───────┐
                                          │   OpenAI API │
                                          │ GPT‑4.1      │
                                          │ Whisper      │
                                          │ TTS          │
                                          └──────────────┘
```

**Request flow for a spoken command**

```
Tap mic → record → POST /api/transcribe → transcript
        → POST /api/assistant → { intent + structured JSON }
        → render explanation/quiz → POST /tts → speak aloud
```

The backend is layered for clean separation of concerns:

- **routes/** — thin HTTP handlers (validation + response shaping only).
- **services/** — business logic; one module per capability (intent, explanation, quiz, transcription, tts).
- **prompts/** — system prompts and prompt builders, isolated from logic.
- **models/** — Pydantic schemas; the single source of truth for the API contract.
- **utils/** — cross‑cutting concerns (error envelope, robust JSON parsing, logging).

---

## 🧰 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, TypeScript, Vite 6, TailwindCSS 3 |
| State | React Context API + custom hooks |
| PDF | jsPDF (lazy‑loaded) |
| Backend | Python 3.11–3.14, FastAPI, Uvicorn, Pydantic v2 |
| LLM (chat/JSON) | OpenAI **GPT‑4.1** _or_ **Groq** `openai/gpt-oss-20b` (free) |
| Speech‑to‑Text | OpenAI **Whisper** (`whisper-1`) _or_ **Groq** `whisper-large-v3-turbo` (free) |
| Text‑to‑Speech | **edge‑tts** neural voices (free, default) _or_ OpenAI **TTS** |

> **Provider‑agnostic by design:** the LLM + Whisper calls go through the OpenAI SDK pointed at
> `OPENAI_BASE_URL`, so OpenAI, **Groq**, OpenRouter, Together or a local **Ollama** all work by
> changing env vars only — no code changes. TTS is pluggable via `TTS_PROVIDER` (`edge` | `openai`).

---

## 📁 Project Structure

```
project/
├── README.md
├── backend/
│   ├── main.py                  # FastAPI app, CORS, error handlers, lifespan
│   ├── config.py                # Pydantic-settings config from .env
│   ├── requirements.txt
│   ├── .env.example
│   ├── routes/                  # HTTP endpoints
│   │   ├── health.py            #   GET  /health
│   │   ├── transcribe.py        #   POST /api/transcribe
│   │   ├── assistant.py         #   POST /api/assistant
│   │   └── tts.py               #   POST /tts
│   ├── services/                # Business logic
│   │   ├── openai_client.py     #   cached client + error translation
│   │   ├── chat_service.py      #   JSON chat completions helper
│   │   ├── intent_service.py    #   EXPLAIN / QUIZ / UNKNOWN (+ fallback)
│   │   ├── explanation_service.py
│   │   ├── quiz_service.py
│   │   ├── transcription_service.py
│   │   ├── tts_service.py
│   │   └── assistant_service.py # orchestrates intent → generation
│   ├── prompts/                 # System prompts + builders
│   │   ├── intent_prompt.py
│   │   ├── explanation_prompt.py
│   │   └── quiz_prompt.py
│   ├── models/
│   │   └── schemas.py           # Pydantic request/response models
│   └── utils/
│       ├── errors.py            # AppError hierarchy + handlers
│       ├── json_parsing.py      # tolerant JSON extraction
│       └── logging_config.py
└── frontend/
    ├── index.html
    ├── package.json
    ├── vite.config.ts           # dev proxy + @ alias
    ├── tailwind.config.js
    ├── tsconfig.json
    ├── .env.example
    └── src/
        ├── main.tsx
        ├── App.tsx
        ├── index.css
        ├── types/               # Shared TS types (mirror backend)
        ├── services/            # api.ts (fetch), audio.ts (mic)
        ├── hooks/               # useRecorder, useTextToSpeech, useHealth,
        │                        # useKeyboardShortcuts, useFullscreen, useLocalStorage
        ├── context/             # AppContext (orchestration), ThemeContext
        ├── pages/
        │   └── Home.tsx
        ├── components/
        │   ├── MicButton.tsx
        │   ├── LandingHero.tsx
        │   ├── ExplanationView.tsx
        │   ├── QuizView.tsx
        │   ├── Sidebar.tsx
        │   ├── TopBar.tsx
        │   ├── ControlDock.tsx
        │   ├── TranscriptBar.tsx
        │   ├── Notifications.tsx
        │   ├── ConfigBanner.tsx
        │   ├── ErrorBoundary.tsx
        │   ├── diagrams/        # Reusable SVG diagram components
        │   │   ├── DiagramRenderer.tsx
        │   │   ├── FlowDiagram.tsx
        │   │   ├── CycleDiagram.tsx
        │   │   ├── FoodChainDiagram.tsx
        │   │   ├── ElectricCircuitDiagram.tsx
        │   │   ├── PlanetSystemDiagram.tsx
        │   │   └── ComparisonDiagram.tsx
        │   └── ui/              # Icons, IconButton, ThinkingDots, SoundWave
        └── utils/               # constants, format, clipboard, pdf, id
```

---

## 🆓 Free Setup (No OpenAI Key)

Run the whole app for **₹0** with one free Groq key (no credit card) and keyless edge‑tts.

1. **Get a free Groq key** → <https://console.groq.com/keys> (sign up, create a key).
2. **Configure the backend**
   ```bash
   cd backend
   cp .env.example .env
   ```
   The example file is already set to the free stack:
   ```env
   OPENAI_API_KEY=gsk_your_groq_key_here          # ← paste your Groq key
   OPENAI_BASE_URL=https://api.groq.com/openai/v1
   OPENAI_CHAT_MODEL=openai/gpt-oss-20b
   OPENAI_WHISPER_MODEL=whisper-large-v3-turbo
   TTS_PROVIDER=edge                               # free voice, no key
   EDGE_TTS_VOICE=en-IN-NeerjaNeural
   ```
3. **Install & run** (see [Installation](#-installation) / [Running Locally](#-running-locally)).

That's it — explanations, quizzes, transcription **and** spoken audio all work for free.

**Other free / local providers** (all OpenAI‑compatible — just change `OPENAI_BASE_URL`, key and models):

| Provider | `OPENAI_BASE_URL` | Notes |
|----------|-------------------|-------|
| **Groq** ⭐ | `https://api.groq.com/openai/v1` | Free, fast, hosts Whisper (STT). Recommended. |
| **OpenRouter** | `https://openrouter.ai/api/v1` | Has some free chat models (no Whisper STT). |
| **Together** | `https://api.together.xyz/v1` | Free credits. |
| **Ollama** (local) | `http://localhost:11434/v1` | Fully offline chat (set `OPENAI_API_KEY=ollama`). No Whisper — pair with Groq for STT. |

> ℹ️ For voice **input** you need a Whisper‑capable STT provider (OpenAI or **Groq**). If your
> chat provider has no STT, keep `OPENAI_*` pointed at Groq for transcription, or type prompts
> via the on‑screen example buttons.

---

## ⚙️ Installation

### Prerequisites
- **Node.js** ≥ 18 (tested on 20/22/25)
- **Python** ≥ 3.11 (tested up to 3.14)
- An LLM/STT API key — a **free [Groq](https://console.groq.com/keys) key** (no credit card) or an **OpenAI** key.
  Text‑to‑speech uses free edge‑tts and needs no key.

### 1. Clone

```bash
git clone <your-repo-url>
cd project
```

### 2. Backend setup

```bash
cd backend
python -m venv venv

# Activate the virtual environment
#   Windows (PowerShell):
venv\Scripts\Activate.ps1
#   Windows (Git Bash):
source venv/Scripts/activate
#   macOS / Linux:
source venv/bin/activate

pip install -r requirements.txt
cp .env.example .env          # then edit .env and add your OPENAI_API_KEY
```

### 3. Frontend setup

```bash
cd ../frontend
npm install
cp .env.example .env          # optional — defaults work with the Vite proxy
```

---

## 🔐 Environment Variables

### Backend — `backend/.env`

| Variable | Required | Default | Description |
|----------|:--------:|---------|-------------|
| `OPENAI_API_KEY` | ✅ | — | API key for the LLM/STT provider (your **free Groq key** or an OpenAI key) |
| `OPENAI_BASE_URL` | ❌ | _(OpenAI)_ | OpenAI‑compatible base URL. Groq: `https://api.groq.com/openai/v1` |
| `OPENAI_CHAT_MODEL` | ❌ | `gpt-4.1` | Chat model. Groq free: `openai/gpt-oss-20b` |
| `OPENAI_WHISPER_MODEL` | ❌ | `whisper-1` | STT model. Groq free: `whisper-large-v3-turbo` |
| `TTS_PROVIDER` | ❌ | `edge` | `edge` (free, no key) or `openai` |
| `EDGE_TTS_VOICE` | ❌ | `en-IN-NeerjaNeural` | edge‑tts voice (e.g. `hi-IN-SwaraNeural`). `edge-tts --list-voices` |
| `OPENAI_TTS_MODEL` | ❌ | `gpt-4o-mini-tts` | Used only when `TTS_PROVIDER=openai` |
| `OPENAI_TTS_VOICE` | ❌ | `alloy` | Used only when `TTS_PROVIDER=openai` |
| `OPENAI_TIMEOUT_SECONDS` | ❌ | `60` | Request timeout for the provider |
| `CORS_ALLOW_ORIGINS` | ❌ | `http://localhost:5173,...` | Comma‑separated allowed origins (`*` for all) |
| `LOG_LEVEL` | ❌ | `INFO` | `DEBUG` / `INFO` / `WARNING` / `ERROR` |

> `backend/.env.example` already ships with the **free Groq + edge‑tts** values filled in —
> copy it to `.env` and paste your Groq key into `OPENAI_API_KEY`.

### Frontend — `frontend/.env`

| Variable | Required | Default | Description |
|----------|:--------:|---------|-------------|
| `VITE_API_BASE_URL` | ❌ | _(empty)_ | Backend base URL. Leave empty in dev (Vite proxies `/api`, `/tts`, `/health`). |
| `VITE_API_PROXY_TARGET` | ❌ | `http://localhost:8000` | Backend origin the dev server proxies to |

---

## ▶️ Running Locally

Open **two terminals**.

**Terminal 1 — backend**
```bash
cd backend
# (activate venv)
uvicorn main:app --reload --port 8000
```
> 🪟 **Windows note:** if `--reload` crashes with a `multiprocessing`/`freeze_support`
> error (a known uvicorn + Windows + Python 3.14 quirk), use the included guarded
> launcher instead — it enables auto-reload safely:
> ```bash
> python run.py
> ```
> Or simply run without the watcher: `uvicorn main:app --port 8000`.
- API: <http://localhost:8000>
- Interactive docs (Swagger): <http://localhost:8000/docs>
- Health: <http://localhost:8000/health>

**Terminal 2 — frontend**
```bash
cd frontend
npm run dev
```
- App: <http://localhost:5173>

Open the app, allow microphone access, tap the big mic and say _“Explain the water cycle”_.

> 💡 If you see a yellow banner, the backend is unreachable or no API key is configured —
> the message tells you exactly what to fix. The app still loads so you can explore the UI.

### Production build (frontend)
```bash
cd frontend
npm run build      # type-checks then bundles to dist/
npm run preview    # serve the production build locally
```

---

## 📡 API Reference

### `POST /api/transcribe`
Transcribe recorded audio (multipart form‑data, field `audio`).

```http
POST /api/transcribe
Content-Type: multipart/form-data
audio=<file: webm/ogg/mp3/wav/m4a>
```
```json
{ "text": "Explain photosynthesis to class 8" }
```

### `POST /api/assistant`
Detect intent and return a structured response.

```json
// Request
{ "text": "Explain Photosynthesis to Class 8" }
```
```json
// Response (intent = EXPLAIN)
{
  "intent": "EXPLAIN",
  "transcript": "Explain Photosynthesis to Class 8",
  "explanation": {
    "title": "Photosynthesis",
    "spoken_explanation": "Chalo bachon, aaj hum photosynthesis seekhenge...",
    "visual_type": "photosynthesis",
    "visual_data": { "steps": ["Sunlight", "Leaf", "CO2 + Water", "Glucose", "Oxygen"] },
    "key_points": ["Plants apna khana khud banate hain", "Oxygen release hoti hai"]
  },
  "quiz": null,
  "message": null
}
```
```json
// Response (intent = QUIZ)
{
  "intent": "QUIZ",
  "transcript": "Create a 5 question science quiz",
  "explanation": null,
  "quiz": {
    "title": "Science Quiz",
    "questions": [
      {
        "question": "Which gas do plants release during photosynthesis?",
        "options": ["Oxygen", "Carbon dioxide", "Nitrogen", "Hydrogen"],
        "answer": "Oxygen",
        "explanation": "Plants release oxygen as a by-product."
      }
    ]
  },
  "message": null
}
```

### `POST /tts`
Synthesize speech. Returns `audio/mpeg` bytes.

```json
{ "text": "Chalo bachon, aaj hum seekhenge...", "voice": "alloy" }
```

### `GET /health`
```json
{ "status": "ok", "configured": true, "models": { "chat": "gpt-4.1", "whisper": "whisper-1", "tts": "gpt-4o-mini-tts" } }
```

**Error envelope** (all errors share one shape):
```json
{ "error": { "code": "configuration_error", "message": "The assistant is not configured. Please add an OpenAI API key." } }
```

---

## 🧠 How It Works

### Intent detection
A small, deterministic (`temperature=0`) GPT call classifies each request and extracts the
topic. If the model call fails, a **keyword fallback** keeps the classroom moving
(`quiz`, `sawaal`, `test` → QUIZ; `explain`, `samjhao`, `what is` → EXPLAIN).

### Structured explanations & quizzes
Generation uses `response_format=json_object` for reliable JSON, then a **tolerant parser**
(strips markdown fences, extracts the first balanced object) and **Pydantic validation**.
Quizzes are sanitised so the `answer` always exactly matches one of the `options`.

### Dynamic diagrams (no image generation)
GPT picks a `visual_type` and provides `visual_data.steps`. The frontend
`DiagramRenderer` maps the type to a **reusable React SVG component**:

| `visual_type` | Component | Example |
|---------------|-----------|---------|
| `photosynthesis`, `flow` | `FlowDiagram` | Sun → Leaf → CO₂+Water → Glucose → Oxygen |
| `water_cycle`, `cycle` | `CycleDiagram` | Evaporation → Cloud → Rain → River → ↻ |
| `food_chain` | `FoodChainDiagram` | Grass → Rabbit → Fox |
| `electric_circuit` | `ElectricCircuitDiagram` | Battery → Switch → Bulb (animated current) |
| `planet_system` | `PlanetSystemDiagram` | Sun + orbiting planets |
| `comparison` | `ComparisonDiagram` | Solid vs Liquid |

Unknown types **always degrade gracefully** to a flow diagram built from `steps`, so the
board never shows an empty space.

### Speech
Every explanation auto‑plays via OpenAI TTS; each quiz question is read aloud as it appears,
and the correct answer is spoken on reveal. A single mute toggle stops all audio.

---

## ⌨️ Keyboard Shortcuts

| Key | Action |
|-----|--------|
| <kbd>Space</kbd> / <kbd>M</kbd> | Start / stop microphone |
| <kbd>S</kbd> | Mute / unmute audio |
| <kbd>F</kbd> | Toggle fullscreen |
| <kbd>Esc</kbd> | Close sidebar / go home |
| <kbd>←</kbd> / <kbd>→</kbd> | Previous / next question (quiz) |
| <kbd>R</kbd> | Reveal answer (quiz) |

_(Shortcuts are ignored while typing in inputs.)_

---

## 🚀 Deployment

### Backend (FastAPI)
Deploy to **Render**, **Railway**, **Fly.io**, or any container host.

```bash
uvicorn main:app --host 0.0.0.0 --port $PORT
```
Set env vars (`OPENAI_API_KEY`, and `CORS_ALLOW_ORIGINS=https://your-frontend.example`).
A minimal Dockerfile:

```dockerfile
FROM python:3.12-slim
WORKDIR /app
COPY backend/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY backend/ .
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
```

### Frontend (static)
Deploy `frontend/dist` to **Vercel**, **Netlify**, **Cloudflare Pages**, or **GitHub Pages**.

```bash
cd frontend
npm run build
```
Set `VITE_API_BASE_URL=https://your-backend.example` so the app calls your hosted API,
and make sure that origin is allowed in the backend’s `CORS_ALLOW_ORIGINS`.

> 🔒 Browsers only allow microphone access over **HTTPS** (or `localhost`). Serve the
> frontend over HTTPS in production.

---

## 🖼 Screenshots

> _Add screenshots / a screen recording here._

| Landing | Explanation | Quiz |
|---------|-------------|------|
| _![Landing page placeholder](docs/screenshot-landing.png)_ | _![Explanation view placeholder](docs/screenshot-explanation.png)_ | _![Quiz view placeholder](docs/screenshot-quiz.png)_ |

| Dark mode | History sidebar | Results |
|-----------|-----------------|---------|
| _![Dark mode placeholder](docs/screenshot-dark.png)_ | _![Sidebar placeholder](docs/screenshot-sidebar.png)_ | _![Results placeholder](docs/screenshot-results.png)_ |

---

## 🔮 Future Improvements

- 🌐 **Streaming responses** — stream explanation text + TTS for lower latency.
- 🗣️ **Live partial transcription** — show words as the teacher speaks.
- 🧑‍🎓 **Student response capture** — collect class answers via QR/phones and aggregate.
- 🧮 **More diagram types** — graphs, number lines, geometry, labelled biology figures.
- 🌍 **Full Hindi (Devanagari) mode** and other regional languages.
- 💾 **Server‑side persistence** — accounts, saved lessons, shareable links.
- ♿ **Accessibility** — captions for spoken audio, screen‑reader passes, dyslexia‑friendly fonts.
- 🧪 **Test suites** — pytest for services, Vitest + Testing Library for components.
- 📊 **Analytics** — most‑requested topics to guide lesson planning.

---

<div align="center">

Built with ❤️ for **Connecting Dreams Foundation** — Round 2 Technical Assignment.

</div>
