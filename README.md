# REST Social Network

A full-stack social network project with an Express/MongoDB backend and a React
frontend. The backend exposes REST endpoints, handles image uploads, and uses
Socket.IO; the frontend is built with Vite.

## Requirements

- Node.js 20.19 or newer
- MongoDB, local or hosted

## Backend

```sh
cd BackEnd
npm install
```

Copy `BackEnd/.env.example` to `BackEnd/.env`, set `MONGODB_URI` to your
database connection string, and replace `JWT_SECRET` with a long random value.
Then run:

```sh
npm start
```

The API listens on port `8080`.

## Frontend

In a second terminal:

```sh
cd FrontEnd
npm install
npm run dev
```

For a production frontend build, run `npm run build` from `FrontEnd/`.

## Free deployment

- Deploy `BackEnd/` from `render.yaml` as a free Render web service. Configure
  `MONGODB_URI`, a unique `JWT_SECRET`, and `FRONTEND_URL` with the deployed
  Vercel origin.
- Deploy `FrontEnd/` on Vercel and set `VITE_API_URL` and `VITE_SOCKET_URL` to
  the Render service URL before building.
- The frontend includes Vercel SPA routing in `FrontEnd/vercel.json`.

Render's free service may sleep when idle, and uploaded images are currently
stored on ephemeral service storage. Use persistent object storage before
relying on uploaded images long term.

## Layout

- `BackEnd/`: Express routes, controllers, models, and Socket.IO server
- `FrontEnd/`: React application and Vite configuration

Environment files, dependencies, generated builds, and logs are ignored by
Git. Never commit database credentials.
