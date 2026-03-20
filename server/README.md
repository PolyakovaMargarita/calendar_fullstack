# Calendar API

[NestJS](https://nestjs.com/) + MongoDB (Mongoose). Global route prefix: `api`.

## Environment

See [`.env.example`](.env.example): `PORT`, `MONGODB_URI`.

## Scripts

```bash
npm install
npm run start:dev    # watch mode
npm run start:prod   # after npm run build
npm run build
npm run lint
npm run test:e2e     # uses mongodb-memory-server; no local Mongo required
```

Full stack (Docker, client): [repository README](../README.md).
