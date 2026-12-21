# TaskPlanet Social

A responsive social feed inspired by the TaskPlanet Social page. It includes email signup and login, text and image posts, a public feed, likes, and comments.

## Run locally

1. Install MongoDB locally or create a MongoDB Atlas database.
2. Copy `backend/.env.example` to `backend/.env` and set `MONGODB_URI` and a private `JWT_SECRET`.
3. In `backend/`, run `npm install` and then `npm run dev`.
4. In a second terminal, open `frontend/`, run `npm install`, then `npm run dev`.
5. Open the Vite app at `http://localhost:5174`. Its `/api` requests proxy to Express on port 4000.

## Deploy on Render

The root `render.yaml` deploys one Node web service with `backend` as its root. Render installs backend dependencies, then the backend `build` script installs frontend dependencies (including Vite) and builds React into `frontend/dist`. Express serves the API under `/api` and the built frontend for browser routes.

Set `MONGODB_URI` to your MongoDB Atlas connection string when Render prompts for it. Render generates `JWT_SECRET` from the Blueprint. No separate frontend service or `VITE_API_URL` is needed.

## Structure

- `backend/src/config/` — database connection
- `backend/src/controllers/` — request and response handling
- `backend/src/middleware/` — authentication and error handling
- `backend/src/models/` — Mongoose user and post models
- `backend/src/routes/` — API route definitions
- `backend/src/services/` — authentication and post operations
- `frontend/src/App.jsx`, `main.jsx`, `app.routes.jsx` — app entry and routes
- `frontend/src/features/auth/` — React Context, auth dialog, hooks, and API service
- `frontend/src/features/feed/` — social page, feed components, hook, API service, and styles
- `frontend/src/shared/` — shared API client and UI primitives

The MongoDB database uses two collections: `users` and `posts`. Comments are embedded in post documents.

The frontend uses app-level routing, a feature-based structure, React Context for authentication, and generated shadcn/ui components styled with Tailwind CSS.

## Attribution

The interface direction applies ideas from [unslop](https://github.com/heydamir/unslop), by Damir Sokolovsky, licensed under CC BY 4.0.
