# BriefReady

Turns a client's request (English, Hindi or Bengali) into a reviewed brief and scope document.

## Run locally

Needs Node.js 18+, Python 3.10+ and a [Gemini API key](https://aistudio.google.com/app/apikey). Commands are for Windows PowerShell.

    git clone https://github.com/frostalbear/BriefReady.git
    cd BriefReady

Backend (terminal 1):

    cd backend
    copy .env.example .env
    notepad .env
    py -m pip install -r requirements.txt
    py -m uvicorn main:app --port 8000

Frontend (terminal 2, from the BriefReady folder):

    copy .env.example .env.local
    npm install
    npm run dev

Open http://localhost:5173.

## Deploy

- Backend: any Python host. Root `backend`, start `uvicorn main:app --host 0.0.0.0 --port $PORT`, set `GEMINI_API_KEY`.
- Frontend (Vercel): set `VITE_API_URL` to the backend URL, then redeploy.
- For a different frontend address, add it to `allow_origins` in `backend/main.py`.

## Features

- Create Brief: paste or speak a request; language detection and translation
- Workspace: Confirmed / Unclear / Missing indicators, readiness score, editable brief, questions, checklist, download
- Scope Radar: vague, incomplete and conflicting requirements with risk and questions
- Scope Drafter: editable, downloadable scope document
- Scope Guard: keyword comparison plus AI scope-creep check for later messages
- Project timeline and deadline

## Architecture

React + Vite + Tailwind frontend. FastAPI backend with `/api/translate`, `/api/radar` and `/api/scope`, all calling Gemini.
The API key stays on the backend. Project data is kept in the browser's localStorage; there is no database or login.

## Limitations

- One project per browser; the timeline continues across new requests until data is deleted.
- Brief extraction and the Scope Guard keyword check are English rules.
- AI findings can be wrong or incomplete; review them before sending anything to a client.
