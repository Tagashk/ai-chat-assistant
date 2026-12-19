# Deploying to Hostinger

For the Hostinger **Business Web Hosting** plan (Node.js apps). The app runs as two websites:

| Website | What runs there | Folder in this repo |
|---|---|---|
| `chat.tagashk.de` | Frontend (React, static) | `frontend` |
| `api-chat.tagashk.de` | Backend (Node/Express) | `backend` |

Both deploy from GitHub and redeploy on every push to `main`.

## 1. Database

1. hPanel → **Databases → MySQL Databases**: database `u554307436_chatapp`, user `u554307436_chatuser`.
2. Set the user's password in hPanel and keep it somewhere safe.
3. Nothing to import: the backend creates its table automatically on first start (from `backend/db/schema.sql`).

## 2. Backend (`api-chat.tagashk.de`)

1. hPanel → add a website for `api-chat.tagashk.de` → **Node.js web app → Import from GitHub** → repo `ai-chat-assistant`, branch `main`.
2. Build settings:

   | Setting | Value |
   |---|---|
   | Root directory | `backend` |
   | Framework preset | Express (or Other) |
   | Node version | 22.x or newer |
   | Build command | none |
   | Entry file | `index.js` |

3. Environment variables:

   ```
   NODE_ENV=production
   CORS_ORIGIN=https://chat.tagashk.de
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_USER=u554307436_chatuser
   DB_PASSWORD=your-database-password
   DB_DATABASE=u554307436_chatapp
   GEMINI_API_KEY=your-gemini-key
   GEMINI_MODEL=gemini-3.5-flash-lite
   CHAT_RATE_LIMIT=20
   ```

   `DB_HOST` must be `127.0.0.1` (not `localhost`).

4. Deploy, then open `https://api-chat.tagashk.de/api/health`. It should show `{"success":true,"message":"OK"}`.

## 3. Frontend (`chat.tagashk.de`)

1. hPanel → add a website for `chat.tagashk.de` → **Node.js web app → Import from GitHub**, same repo and branch.
2. Build settings:

   | Setting | Value |
   |---|---|
   | Root directory | `frontend` |
   | Framework preset | Vite |
   | Node version | 22.x or newer |
   | Build command | `npm run build` |
   | Output directory | `dist` |
   | Entry file | **leave empty** |

3. Environment variable (no trailing slash; redeploy after changing it):

   ```
   VITE_API_BASE_URL=https://api-chat.tagashk.de/api
   ```

4. Deploy, then open `https://chat.tagashk.de` and send a message.

> Leave **Entry file** empty for the frontend. With an entry file, Hostinger treats it as a Node server and the site returns 403.

## Troubleshooting

| Problem | Fix |
|---|---|
| `/api/health` doesn't load | Check the backend's deployment log in hPanel; usually a missing or wrong variable. |
| "error starting server" / database errors in the log | `DB_HOST=127.0.0.1` and the **full** prefixed database and user names. |
| Browser shows a CORS error | `CORS_ORIGIN` must be exactly `https://chat.tagashk.de` (no trailing slash). |
| Chat says "Can't reach…" or every message fails | `VITE_API_BASE_URL` is wrong; fix it and redeploy the frontend. |
| Site shows 403 | The frontend has an **Entry file** set; clear it and redeploy. |
| "The AI has reached its free usage limit" | The free Gemini quota is used up; it resets later. |
