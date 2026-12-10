# Sonora

A Spotify-style music web app. It uses React and Tailwind on the frontend, Node.js and Express for the API, and MongoDB for the database.

Live: https://fsdetefinal.vercel.app

## What it does

Apart from the usual stuff (search, playlists, liked songs, a player), I added two things I felt Spotify is missing:

- **Smart Library**: tag your playlists, put them in folders, or make smart folders that collect every playlist with a certain tag. You can also select several playlists and move, tag, pin or delete them in one go.
- **Recommendations that explain themselves**: every suggestion says why it was picked, you can thumbs-up or thumbs-down it, and you can stop a playlist from affecting your recommendations.

There's also a dashboard with listening stats, and a plain HTML/JS landing page at `/landing.html`.

## Running it locally

You need Node.js and MongoDB running on your machine.

```bash
cd 534_FSD_ETE
npm run install:all
npm run dev
```

Then open http://localhost:5173 and log in with `olivia@sonora.app` / `olivia123`.

The database fills itself with songs the first time the backend starts. `npm run seed` resets it.

## Deploying on Vercel

1. Create a free MongoDB Atlas cluster and allow access from `0.0.0.0/0`.
2. Import the repo in Vercel and set the root directory to `534_FSD_ETE`.
3. Add two environment variables: `MONGO_URI` (your Atlas connection string) and `JWT_SECRET` (any random text).
4. Deploy. If something's off, `/api/health` tells you what's wrong.

## Folders

- `frontend/`: the React app and the landing page
- `backend/`: Express routes, controllers and Mongoose models
- `api/`: the small wrapper Vercel uses to run the backend
