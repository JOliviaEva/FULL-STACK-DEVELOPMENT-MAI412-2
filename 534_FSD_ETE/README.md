# Sonora – Spotify-style Music App (534 FSD ETE)

Full-stack app: **React + Tailwind** (frontend), **Node.js + Express** (REST API), **MongoDB** (database).

## Project structure (Vercel-ready)
```
534_FSD_ETE/
├── api/index.js      # Vercel serverless function -> Express app
├── backend/          # Express app, models, routes, controllers, seed
├── frontend/         # React + Vite + Tailwind (built to frontend/dist)
├── package.json      # backend dependencies for the Vercel function
└── vercel.json       # build settings + /api rewrite + SPA fallback
```

## Run locally
Start MongoDB, then:
```bash
cd 534_FSD_ETE
npm run install:all     # first time only
npm run dev             # starts backend (5000) AND frontend (5173) together
```
Open http://localhost:5173 · Login: **olivia@sonora.app / olivia123** · Landing page: http://localhost:5173/landing.html

`npm run seed` resets the database. The frontend needs the backend running: "ECONNREFUSED" in the Vite terminal means the backend is not started.

## Deploy on Vercel
1. Create a free **MongoDB Atlas** cluster, allow access from `0.0.0.0/0`, copy the connection string.
2. Push the repo to GitHub → Vercel → **Add New Project** → import the repo.
3. Set **Root Directory** = `534_FSD_ETE` (build settings are read from `vercel.json`).
4. Add environment variables: `MONGO_URI` (Atlas string) and `JWT_SECRET` (any long random text).
5. Deploy, then open `https://<your-app>.vercel.app/api/health`. It should say `"db":"connected"`. If it shows an error, the message says what to fix (missing MONGO_URI, wrong password or Atlas IP access).
6. The database is filled automatically on the first request. Log in with olivia@sonora.app / olivia123.

Or with the CLI: `cd 534_FSD_ETE && npx vercel` (then `npx vercel --prod`).

## Requirement mapping
| Requirement | Where |
|---|---|
| HTML5 + Tailwind responsive layout, navbar, header, footer, cards, grids | `frontend/landing.html`, `src/components/layout/*` |
| Vanilla JS: events, form validation, DOM manipulation, toasts, fetch/JSON | `frontend/src/landing/landing.js` |
| React pages + routing (Login, Register, Home, Search, Library, Playlist, Liked, Dashboard) | `src/App.jsx`, `src/pages/*` |
| Reusable components + props | `src/components/ui/*`, `src/components/music/*` |
| Hooks & state (useState, useEffect, useContext, custom hooks) | `src/context/*`, `src/hooks/*` |
| Axios API communication | `src/api/client.js`, `src/api/services.js` |
| Express REST API + MongoDB (Mongoose) CRUD | `backend/routes`, `backend/controllers`, `backend/models` |
| **Proposed enhancement:** Smart Library (tags, smart folders, bulk actions) + "Why this?" recommendations with feedback & exclude-from-taste | `pages/Library.jsx`, `components/library/*`, `controllers/playlist|folder|tag|recommendation.controller.js` |
| Extra features: search, filtering, sorting, analytics dashboard | `pages/Search.jsx`, `pages/Dashboard.jsx`, `controllers/analytics.controller.js` |

## Main API endpoints
`POST /api/auth/register` · `POST /api/auth/login` · `GET /api/tracks?q=&genre=&mood=&sort=` ·
`GET|POST /api/playlists` · `GET|PUT|PATCH|DELETE /api/playlists/:id` · `PATCH /api/playlists/bulk` ·
`POST|DELETE /api/playlists/:id/tracks` · `GET|POST|PUT|DELETE /api/folders` · `GET|POST|PUT|DELETE /api/tags` ·
`GET|POST|DELETE /api/feedback` · `GET /api/recommendations?mood=` · `GET /api/analytics/overview`
