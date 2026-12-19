# AI Chat Assistant

A full-stack AI chat app, inspired by ChatGPT, built as a learning project at Evangadi Tech. Users chat with Google Gemini; every conversation is saved in MySQL and answers render as Markdown with syntax-highlighted code.

**Stack:** React 19 · Vite · Axios · Node.js · Express 5 · MySQL · Google Gemini API

## Features

- Chat with Google Gemini, which remembers the last messages of the conversation
- Markdown answers with syntax-highlighted code blocks
- Each browser gets its own private chat (random session id); **New chat** starts over
- Rate limiting (20 messages per 10 minutes per visitor) to protect the API key
- Input validation and safe error messages
- Responsive layout for desktop and phones

## Project structure

```
backend/    Express API (index.js, src/api, src/middleware, db/schema.sql)
frontend/   React app (src/App.jsx, src/components, src/api.js)
```

## Run it locally

**1. Database.** Create a MySQL database (e.g. `chat_clone`) and run `backend/db/schema.sql` in it.

**2. Backend**

```bash
cd backend
cp .env.example .env      # fill in database details and your Gemini API key
npm install
npm run dev               # http://localhost:4000
```

**3. Frontend**

```bash
cd frontend
cp .env.example .env      # points to the backend URL
npm install
npm run dev               # http://localhost:5173
```

## API

All chat routes need an `X-Session-Id` header (a UUID; the frontend sends it automatically).

| Method | Route | Description |
|---|---|---|
| GET | `/api/health` | Health check |
| GET | `/api/chat/conversations` | Messages of this session |
| POST | `/api/chat/conversations` | Body `{ "question": "..." }`, returns the saved question and AI answer |

## Deployment notes

- Never commit `backend/.env`. The Gemini key stays on the server only.
- Set `CORS_ORIGIN` on the backend to the deployed frontend URL.
- Set `VITE_API_BASE_URL` on the frontend to the deployed backend URL + `/api`.

---

Built for learning by Tagash Kebena. Not affiliated with OpenAI or ChatGPT.
