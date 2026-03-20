# Calendar Fullstack

## Docker

```bash
docker compose up --build
```

- http://localhost:8080 — UI  
- http://localhost:4000/api — API  

## Local dev

Requires **Node 20+** and **Docker** (Mongo).

```bash
npm install
npm run db
```

Copy `server/.env.example` to `server/.env` and set `MONGODB_URI=mongodb://127.0.0.1:27017/calendar_tasks`.

From the **repository root**:

```bash
npm run dev
```

Client: http://localhost:5173 (`/api` proxied to port 4000).
