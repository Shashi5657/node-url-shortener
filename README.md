# URL Shortener — Backend

This directory contains the Express + MongoDB backend for the URL Shortener project.

Features
- Create short links with optional custom codes
- List links and view per-code stats
- Delete links
- Redirect route `/:code` which issues a 302 and records click stats
- Health endpoint at `/healthz`

Requirements
- Node.js 16+ (or latest LTS)
- npm
- MongoDB connection (Atlas or local)

Environment
Create a `.env.local` in this folder with the following variables:

```
MONGO_URI=mongodb+srv://<user>:<password>@cluster0.example.mongodb.net/<dbname>
# (optional) PORT=3000
```

Install

```powershell
cd backend
npm install
```

Run (development)

```powershell
npm run dev
# or
node index.js
```

Server behavior
- The app starts only after a successful MongoDB connection.
- API prefix: `/api/links` (see endpoints below).
- Redirect route: `GET /:code` — the handler increments `clicks`, updates `lastClicked` and `visitHistory` then responds with `302` to the original URL.

API Endpoints

- POST `/api/links`
  - Create a new short link.
  - Body: `{"originalUrl":"https://example.com","customCode":"abc123"}` (customCode optional)
  - Responses: `201` with created shortId; `400` invalid input; `409` code exists.

- GET `/api/links`
  - List all links with `shortId`, `originalUrl`, `clicks`, `lastClicked`, `createdAt`.

- GET `/api/links/:code`
  - Get details for a single code, including `visitHistory`.

- DELETE `/api/links/:code`
  - Delete the link; returns `404` if not found.

- GET `/healthz`
  - Returns `200` and a small JSON `{ ok: true, version: "1.0" }`.

Redirect behavior (counting clicks)
- To count a click you must request the backend redirect route `GET http://<backend-host>:<port>/:code` (this route increments the counters before sending the browser to the final URL).
- If the frontend opens the `originalUrl` directly, the backend will not record the click.

Troubleshooting
- MONGO_URI undefined: ensure `.env.local` exists and is loaded; check logs for connection errors.
- 404 on redirect: verify the `shortId` exists in the database.
- If using separate frontend and backend origins, set `NEXT_PUBLIC_API_URL` in the frontend to point to this backend.

Testing examples (PowerShell / curl)

```powershell
# Create
curl -X POST http://localhost:3000/api/links -H "Content-Type: application/json" -d '{"originalUrl":"https://example.com"}'

# List
curl http://localhost:3000/api/links

# Redirect (will increment clicks)
curl -v http://localhost:3000/abcdef

# Delete
curl -X DELETE http://localhost:3000/api/links/abcdef

