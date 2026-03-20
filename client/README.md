# Calendar client

Calendar UI: **React 19**, **TypeScript**, **Vite**.

## Scripts

```bash
npm install
npm run dev      # http://localhost:5173
npm run build
npm run lint
npm run preview  # serve production build locally
```

## API base URL

- With `npm run dev`, `/api` is proxied to `http://127.0.0.1:4000` (see `vite.config.ts`).
- For a production build without the dev proxy, set `VITE_API_BASE` (see `.env.example`).

Run with the server and Mongo: [repository README](../README.md).
