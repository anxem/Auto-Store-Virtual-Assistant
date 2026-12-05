# Auto-Store-Virtual-Assistant

An AI-powered automotive service and parts virtual call centre built with **LiveKit Agents**, a **Python voice backend**, and a **React + Vite storefront UI (`frontendpro`)**. Styled around **Anselm's Auto Parts**, the application lets customers browse vehicle systems, search parts or VINs, and connect to a real-time voice assistant that greets them by name, looks up their vehicle profile in SQLite (`auto_db.sqlite`), or creates a new profile when needed.

---

## Table of Contents

- [How It Works](#how-it-works)
- [Repository Layout](#repository-layout)
- [Getting Started After `git clone`](#getting-started-after-git-clone)
  - [1. Clone and Inspect the Project](#1-clone-and-inspect-the-project)
  - [2. Set Up the Python Backend & Virtual Environment](#2-set-up-the-python-backend--virtual-environment)
  - [3. Set Up the React Frontend (`frontendpro`)](#3-set-up-the-react-frontend-frontendpro)
  - [4. Configure Environment Variables](#4-configure-environment-variables)
  - [5. Run Locally](#5-run-locally)
- [Deploying to Netlify & LiveKit Cloud](#deploying-to-netlify--livekit-cloud)
- [Troubleshooting](#troubleshooting)

---

## How It Works

### 1. High-Level Architecture

The system splits real-time media/AI processing from the web UI and token generation:

```text
+-------------------------------------------------------------------+
| Browser (Anselm's Auto Parts UI - frontendpro)                    |
|  - Displays storefront, search dock, vehicle systems & voice modal |
|  - Requests JWT via GET /api/getToken?name=<CustomerName>         |
|  - Connects to LiveKit Cloud room over WebRTC                     |
+---------------------------------+---------------------------------+
                                  |
         +------------------------+------------------------+
         | (Token request)                                 | (Audio / Data /
         v                                                 v  Transcription)
+------------------------+                         +------------------------+
| /api/getToken          |                         | LiveKit Cloud Room     |
| - Local: server.py     |                         | - Routes real-time     |
| - Prod: Netlify        |                         |   audio tracks         |
|   Function             |                         +-----------+------------+
|   (getToken.mjs)       |                                     ^
+------------------------+                                     | (Worker session)
                                                   +-----------+------------+
                                                   | Python Voice Agent     |
                                                   | - backend/agent.py     |
                                                   | - backend/prompts.py   |
                                                   | - backend/api.py       |
                                                   | - backend/db_driver.py |
                                                   | - auto_db.sqlite       |
                                                   +------------------------+
```

### 2. End-to-End Voice Call Flow

1. **Initiating the Call (`frontendpro/src/components/LiveKitModal.jsx`):**
   - The user clicks **Talk to an Agent!**, enters their name, and opens the voice modal.
   - The frontend calls `/api/getToken?name=<name>` to retrieve a LiveKit participant token (JWT) containing the user's identity/name and room permissions.
2. **Joining the LiveKit Room (`LiveKitModal.jsx` & `SimpleVoiceAssistant.jsx`):**
   - `LiveKitRoom` connects the browser to `VITE_LIVEKIT_URL` using the fetched token, streams microphone audio to the room, plays back the agent's voice via `RoomAudioRenderer`, and renders live voice/transcript state.
3. **Personalized Greeting (`backend/agent.py` & `backend/prompts.py`):**
   - When the participant joins, `agent.py` reads the participant's name/identity and passes it to `WELCOME_MESSAGE(customer_name)` in `prompts.py`.
   - The agent welcomes the customer to the auto service center by name and prompts them to provide their vehicle VIN to look up their profile—or say **"create profile"** if they do not have one yet.
4. **VIN Lookup & Profile Creation (`backend/api.py` & `backend/db_driver.py`):**
   - As the customer speaks, the agent uses tool functions from `api.py` (`CarSessionState` and `build_car_tools`) backed by `db_driver.py` and `auto_db.sqlite` to query existing vehicle/customer records by VIN or create a new profile when details are provided, then answers automotive questions or directs them to the appropriate department.

### 3. Why Token Minting & Agent Hosting Are Separated

- **Token endpoint (`/api/getToken`):** Uses `LIVEKIT_API_KEY` and `LIVEKIT_API_SECRET` to sign short-lived client tokens. Keeping API secrets server-side (in `server.py` locally or `netlify/functions/getToken.mjs` on Netlify) prevents exposing secret keys in client-side Vite bundles.
- **Voice worker (`backend/agent.py`):** Maintains a persistent real-time connection to LiveKit to process audio streams and invoke tools, which is why it runs as a Python worker process or on a LiveKit agent host rather than inside a static browser bundle.

---

## Repository Layout

```text
Auto-Store-Virtual-Assistant/
├── backend/
│   ├── agent.py                  # Primary LiveKit voice agent entrypoint
│   ├── agent2.py                 # Secondary / experimental agent variant
│   ├── api.py                    # Car session state & tool definitions
│   ├── db_driver.py              # SQLite database access layer
│   ├── prompts.py                # System instructions, VIN lookup & WELCOME_MESSAGE
│   ├── server.py                 # Local token/backend server (if used in dev)
│   └── requirements.txt          # Python package dependencies
├── frontend/                   # Legacy/reference frontend directory (if present)
├── frontendpro/                  # Active upgraded React + Vite storefront UI
│   ├── netlify/
│   │   └── functions/
│   │       └── getToken.mjs      # Netlify serverless function for /api/getToken
│   ├── public/                   # Static public files
│   ├── src/
│   │   ├── assets/               # Bundled local images (e.g., hero-section image)
│   │   ├── components/
│   │   │   ├── LiveKitModal.jsx
│   │   │   └── SimpleVoiceAssistant.jsx
│   │   ├── App.jsx
│   │   └── App.css
│   ├── index.html
│   ├── netlify.toml              # Build & /api/getToken / SPA redirect rules
│   ├── package.json
│   └── vite.config.js
├── auto_db.sqlite                # SQLite database for vehicle/customer profiles
├── .gitignore
└── README.md
```

---

## Getting Started After `git clone`

### 1. Clone and Inspect the Project

```bash
git clone https://github.com/<your-username>/Auto-Store-Virtual-Assistant.git
cd Auto-Store-Virtual-Assistant
```

### 2. Set Up the Python Backend & Virtual Environment

Create and activate a virtual environment (for example `car-va` or `.venv`), then install dependencies from `backend/requirements.txt`:

```bash
python3 -m venv car-va
source car-va/bin/activate
pip install --upgrade pip
pip install -r backend/requirements.txt
```

*(On Windows PowerShell, activate using `.\\car-va\\Scripts\\Activate.ps1` instead of `source car-va/bin/activate`.)*

### 3. Set Up the React Frontend (`frontendpro`)

Install Node dependencies inside `frontendpro` (including LiveKit client/component packages and `livekit-server-sdk` for the Netlify function):

```bash
cd frontendpro
npm install
cd ..
```

### 4. Configure Environment Variables

Create `.env` files where needed (ensure `.env` is listed in `.gitignore` so secrets are never committed):

- **Backend / Agent (`backend/.env` or project root `.env`):**
  ```env
  LIVEKIT_URL=wss://your-project.livekit.cloud
  LIVEKIT_API_KEY=your_livekit_api_key
  LIVEKIT_API_SECRET=your_livekit_api_secret
  # Add any LLM / STT / TTS / model provider API keys used by agent.py
  ```
- **Frontend (`frontendpro/.env`):**
  ```env
  VITE_LIVEKIT_URL=wss://your-project.livekit.cloud
  LIVEKIT_API_KEY=your_livekit_api_key
  LIVEKIT_API_SECRET=your_livekit_api_secret
  ```

### 5. Run Locally

You will typically run the backend agent (and local token server if not using Netlify CLI) alongside the `frontendpro` Vite dev server:

1. **Start the Python voice agent** (with your virtual environment activated):
   ```bash
   cd backend
   python3 agent.py dev
   ```
2. **Start the frontend dev server** in a second terminal:
   ```bash
   cd frontendpro
   npm run dev
   ```
3. Open the Vite URL shown in the terminal (usually `http://localhost:5173`), allow microphone access when prompted, click **Talk to an Agent!**, enter your name, and start speaking.

---

## Deploying to Netlify & LiveKit Cloud

1. **Frontend & `/api/getToken` on Netlify:**
   - Push your repository to Git.
   - Create a Netlify site linked to the repository with `frontendpro` as the build/base directory (configured in `frontendpro/netlify.toml`).
   - Add `VITE_LIVEKIT_URL`, `LIVEKIT_API_KEY`, and `LIVEKIT_API_SECRET` in Netlify's environment variables, then deploy. `frontendpro/netlify/functions/getToken.mjs` serves `/api/getToken`.
2. **Python Voice Agent on LiveKit Cloud:**
   - Authenticate with the LiveKit CLI (`lk cloud auth`) inside `backend/` and deploy the agent (`lk agent create` / `lk agent deploy`) with your LiveKit and model secrets configured.
   - Note that free/Build-tier cloud agents may scale down when idle and take a few extra seconds to cold-start on the first call after inactivity.

---

## Troubleshooting

- **Vite fails to resolve `@livekit/components-styles` or other packages:** Make sure you are running `npm run dev` inside `frontendpro` (not an older `frontend` directory) and have run `npm install` there.
- **No audio or agent doesn't join the call:** Confirm `VITE_LIVEKIT_URL`, `LIVEKIT_API_KEY`, and `LIVEKIT_API_SECRET` all point to the exact same LiveKit project, check browser microphone permissions, and verify `agent.py` is running and registered without errors.
- **Database or VIN lookup issues:** Verify `auto_db.sqlite` is present and readable in the expected path and check `db_driver.py` / `api.py` logs for query or schema details.