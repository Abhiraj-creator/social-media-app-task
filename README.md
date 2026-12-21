# TaskPlanet Social

A responsive social feed inspired by the TaskPlanet Social page. It includes email signup and login, text and image posts, a public feed, likes, and comments.

## Run locally

1. Install MongoDB locally or create a MongoDB Atlas database.
2. Copy `backend/.env.example` to `backend/.env` and set `MONGODB_URI` and a private `JWT_SECRET`.
3. In `backend/`, run `npm install` and then `npm run dev`.
4. In a second terminal, open `frontend/`, run `npm install`, then `npm run dev`.
5. The Vite app uses port 5173 and the API uses port 4000.

Set `VITE_API_URL` in the frontend environment when the API is hosted at a different URL. Set `CLIENT_ORIGIN` in the backend environment to the deployed frontend origin.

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

The frontend uses app-level routing and a feature-based structure. Authentication state lives in React Context; feed API calls are in the feed feature service. The small local UI layer uses Radix primitives and shadcn-style component patterns, with local design tokens so the app does not depend on Tailwind CSS.

## Attribution

The interface direction applies ideas from [unslop](https://github.com/heydamir/unslop), by Damir Sokolovsky, licensed under CC BY 4.0.
