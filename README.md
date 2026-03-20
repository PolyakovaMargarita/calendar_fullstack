# Calendar Fullstack (Docker)

Run the whole stack via Docker Compose: MongoDB + NestJS API + React client (Nginx).

## Quick start

```bash
docker compose up --build
```

After startup:

- UI: http://localhost:8080
- API root: http://localhost:4000/api (JSON with hints; tasks live under `/api/tasks`)
- MongoDB: mongodb://localhost:27017

## Stop

```bash
docker compose down
```

Remove containers with database volume:

```bash
docker compose down -v
```

## Services

- `mongo`: database with persistent volume `mongo-data`
- `server`: NestJS API (`/api/tasks`)
- `client`: React app served by Nginx, with `/api/*` proxied to `server:4000`
