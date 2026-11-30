# MindEase

MindEase uses React 19, Vite, React Router, Tailwind CSS 4, an Express API, and MongoDB Atlas through Mongoose. The Vite client serves the app and proxies `/api` requests to Express during development. The API keeps Atlas access, password hashes, and session signing on the server.

## Run locally

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env.local`.
3. Create a MongoDB Atlas cluster and database user. Add your development IP to the cluster's Network Access list.
4. Set `MONGODB_URI` to the Atlas connection string and `AUTH_SECRET` to a long random value in `.env.local`. Keep these values private.
5. Run `npm run dev` and open `http://localhost:5173`.
6. Register at `/register` as a patient or therapist. Email verification is disabled.

For a production build, run `npm run build`, then `npm start`. The Express server serves the Vite output and API on port 3001 by default. Set `API_PORT` to change it.

To add the starter exercises and learning guides to a fresh Atlas database, run `npm run content:seed` after configuring `.env.local`.

## Features

- Patient and therapist workspaces.
- Mood check-ins, private journal, wellness goals, exercises, and progress dashboard.
- Therapist directory, appointment requests, anonymous text consultation chat, and therapist-authorized written session summaries.
- Appointment overlap prevention enforced by a unique MongoDB index.
- Password sign-in with bcrypt hashes, HTTP-only signed session cookies, and server-side role checks.
- Verified crisis support directory link. Audio and video calls are not provided or recorded.

Email password recovery is not configured. Users can change passwords while signed in from Settings.

## Checks

```bash
npm run lint
npm run build
npm run test:ui
```

The UI smoke check uses the installed Chrome browser and mocked API responses. Live registration, sign-in, booking, messaging, and dashboard checks require working MongoDB Atlas credentials and network access in `.env.local`.
