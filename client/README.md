# Socially Frontend

React + Vite frontend for the Socially full-stack project.

## Setup

1. Open a terminal in the `client` folder.
2. Run `npm install`.
3. Check that `.env` contains `VITE_API_URL=http://localhost:5000/api`.
4. Start the backend in a separate terminal.
5. Run `npm run dev` and open the local URL printed by Vite (usually http://localhost:5173).

## Implemented so far

- Phase A: React Router routes, responsive three-column shell, Socially design styles, API client.
- Phase B: Login, registration, JWT token storage, automatic Bearer header, session restore with `GET /auth/me`, protected and guest routes, logout, inline errors.

The API base URL is configured through `VITE_API_URL`. The backend must allow the frontend origin through its `CLIENT_URL` environment variable.
