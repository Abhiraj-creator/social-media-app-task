# TaskPlanet Social

A responsive social feed inspired by the TaskPlanet Social page. It includes email signup and login, text and image posts, a public feed, likes, and comments.

## Run locally

1. Install MongoDB locally or create a MongoDB Atlas database.
2. Copy `backend/.env.example` to `backend/.env` and set `MONGODB_URI` and a private `JWT_SECRET`.
3. Install dependencies with `npm install` in the root, `frontend`, and `backend` folders.
4. Run `npm run dev` from the root. The Vite app uses port 5173 and the API uses port 4000.

Set `VITE_API_URL` in the frontend environment when the API is hosted at a different URL. Set `CLIENT_ORIGIN` in the backend environment to the deployed frontend origin.

## Structure

- `frontend/` — React and Vite app
- `backend/` — Express API and Mongoose models

The MongoDB database uses two collections: `users` and `posts`. Comments are embedded in post documents.

The frontend uses app-level routing and a feature-based structure. Authentication state lives in React Context; feed API calls are in the feed feature service. The small local UI layer uses Radix primitives and shadcn-style component patterns, with local design tokens so the app does not depend on Tailwind CSS.

## Attribution

The interface direction applies ideas from [unslop](https://github.com/heydamir/unslop), by Damir Sokolovsky, licensed under CC BY 4.0.
