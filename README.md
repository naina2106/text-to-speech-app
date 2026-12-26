# VoxStudio — Full-Stack Text-to-Speech Application

A modern full-stack **Text-to-Speech (TTS)** web application built with **React.js + Vite + Tailwind CSS** on the frontend and **Node.js + Express.js** on the backend.

Users can enter or paste text, pick a language and neural voice, tune speaking speed/pitch/format, generate natural-sounding audio through a REST API, play it in a custom browser player, and download the audio file.

---

## Features

- **Text Input with Live Stats**: Character counter with progress bar, word counter, max length validation, clear button, one-click sample text per language, and `Ctrl+Enter` shortcut.
- **Multi-Language Support**: English (US, UK, India), Hindi, Gujarati, Marathi, Spanish, French, and German.
- **Voice Selection & Favorites**: Male and female neural voices filtered by language, with local favorite pinning.
- **Voice Tuning**: Adjust speaking speed (`0.5×`–`2.0×`), pitch (`-10` to `+10`), and output format (`MP3` / `WebM`).
- **Custom Audio Player**: Play/pause, interactive seek bar (with backend HTTP Range support), elapsed/total duration, volume + mute toggle, playback speed toggle, and animated waveform.
- **Download Audio**: Download generated audio directly from the backend.
- **Recent History**: Client-side history list (`localStorage`) for quick replay or restoring previous text.
- **Light & Dark Mode**: Responsive UI with persisted theme toggle.
- **Error Handling & Security**: Input sanitization, strict voice-language validation, `helmet` security headers, CORS allowlist, rate limiting, XML escaping for SSML, temporary audio auto-cleanup, and safe filename validation.
- **Multi-Provider Backend**: Works out of the box with **free Microsoft Edge Neural TTS** (no API key needed, requires internet), and seamlessly switches to **Google Cloud TTS**, **Microsoft Azure Speech**, or **ElevenLabs** when configured in `.env`.

---

## Project Structure

```text
text-to-speech/
├── client/                         # React + Vite + Tailwind CSS frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── AudioPlayer.jsx
│   │   │   ├── AudioSettings.jsx
│   │   │   ├── DownloadButton.jsx
│   │   │   ├── ErrorMessage.jsx
│   │   │   ├── GenerateButton.jsx
│   │   │   ├── LanguageSelector.jsx
│   │   │   ├── SpeechHistory.jsx
│   │   │   ├── TextInput.jsx
│   │   │   └── VoiceSelector.jsx
│   │   ├── pages/
│   │   │   └── Home.jsx
│   │   ├── services/
│   │   │   └── ttsApi.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
├── server/                         # Node.js + Express backend
│   ├── controllers/
│   │   └── ttsController.js
│   ├── middleware/
│   │   ├── errorHandler.js
│   │   ├── rateLimiter.js
│   │   └── validateRequest.js
│   ├── routes/
│   │   └── ttsRoutes.js
│   ├── services/
│   │   ├── ttsService.js
│   │   └── voicesData.js
│   ├── utils/
│   │   ├── logger.js
│   │   └── tempAudio.js
│   ├── package.json
│   └── server.js
│
├── postman/
│   └── Text-to-Speech.postman_collection.json
├── .env.example
├── .gitignore
└── README.md
```

---

## Getting Started

### Prerequisites

- **Node.js** v18 or higher
- **npm** v9 or higher

### 1. Environment Configuration (Optional)

Copy `.env.example` to `.env` if you want to customize port, limits, or add a cloud TTS API key:

```bash
cp .env.example .env
```

By default (`TTS_PROVIDER=auto`), if no API key is provided the backend uses **free Microsoft Edge Neural TTS** (no key required, requires internet access).

To use a cloud provider, set `TTS_PROVIDER` and its corresponding key in `.env`:
- **Google Cloud TTS**: `TTS_PROVIDER=google` and `GOOGLE_TTS_API_KEY=...`
- **Azure Speech**: `TTS_PROVIDER=azure`, `AZURE_SPEECH_KEY=...`, and `AZURE_SPEECH_REGION=eastus`
- **ElevenLabs**: `TTS_PROVIDER=elevenlabs` and `ELEVENLABS_API_KEY=...`

> **Security:** Never commit `.env` or place API keys inside `client/`.

### 2. Install & Run the Backend

```bash
cd server
npm install
npm run dev
```

The Express API will start at `http://localhost:5002`.

### 3. Install & Run the Frontend

Open a second terminal:

```bash
cd client
npm install
npm run dev
```

The React app will start at `http://localhost:5175` (with Vite proxying `/api` and `/audio` requests to `http://localhost:5002`).

---

## REST API Documentation

### `GET /api/health`
Returns server status, active TTS provider, and configured character limit.

### `GET /api/languages`
Returns all supported languages and sample texts.

### `GET /api/voices`
Returns available voices (optionally filter with `?language=en-US`).

### `POST /api/tts`
Converts text into speech and returns a playable audio URL.

**Request Body:**
```json
{
  "text": "Hello, welcome to the Text-to-Speech application.",
  "language": "en-US",
  "voice": "en-US-AriaNeural",
  "rate": 1,
  "pitch": 0,
  "format": "mp3"
}
```

**Success Response (`200 OK`):**
```json
{
  "success": true,
  "audioUrl": "/audio/tts-xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx.mp3",
  "downloadUrl": "/api/audio/tts-xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx.mp3/download",
  "filename": "tts-xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx.mp3",
  "format": "mp3",
  "language": "en-US",
  "languageName": "English (US)",
  "voice": "en-US-AriaNeural",
  "voiceName": "Aria",
  "provider": "edge",
  "characterCount": 50,
  "generationTimeMs": 640,
  "expiresInMinutes": 30
}
```

### `GET /audio/:filename`
Streams the generated audio file (supports HTTP Range requests for seeking).

### `GET /api/audio/:filename/download`
Downloads the generated audio file as an attachment.

### HTTP Status Codes

| Code | Meaning |
|------|---------|
| `200` | Successful request |
| `206` | Partial content (audio seeking range request) |
| `400` | Validation error (empty text, too long, invalid language/voice, mismatch) |
| `401` / `403` | Unauthorized / Forbidden (invalid provider API key or CORS origin) |
| `404` | Route, language, or audio file not found |
| `429` | Too many requests (rate limit exceeded) |
| `500` | Internal server error |
| `503` | External TTS provider unavailable |

---

## Testing with Postman

Import `postman/Text-to-Speech.postman_collection.json` into Postman to test:
- Health check
- Languages & voices listing
- Language filtering (`?language=hi-IN`)
- Valid TTS generation
- Validation errors (empty text, invalid language, voice/language mismatch)

---

## Deployment

- **Frontend (`client/`)**: Vercel or Netlify (set `VITE_API_BASE_URL` to your deployed backend URL and run `npm run build`).
- **Backend (`server/`)**: Render, Railway, AWS, or Azure (set `CORS_ORIGIN` to your deployed frontend URL and configure any desired TTS provider env vars).
