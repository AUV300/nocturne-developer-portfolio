# Fieldnote Work Queue

A local-first portfolio demo for small-business website maintenance, data processing and digital admin work.

## Stack

- React 19 and TypeScript
- Vite 6
- Node.js 20 and Express 5
- PostgreSQL via `pg`
- Zod request validation
- Vitest, Supertest, Testing Library and PGlite for tests

## Run locally

1. Use Node.js 20 or later and a PostgreSQL database you are authorised to use.
2. Create a local database, then set `DATABASE_URL` to its connection string. `src/server/main.ts` applies the idempotent schema at startup.
3. Run `npm install`, then `npm run dev`.
4. Open `http://127.0.0.1:5173`. The Vite server proxies `/api` to the local API on port 8788.

This demo does not bundle or install PostgreSQL. No credentials or live database are included. Keep it on loopback; there is no authentication or CSRF protection.

## Test and build

```sh
npm test
npm run build
```

The test suite currently has six passing tests. Repository tests run the SQL schema and CRUD statements using PGlite’s embedded PostgreSQL engine. API tests exercise request validation and lifecycle behavior. UI tests exercise create and status-change interactions. These tests do not verify a separate PostgreSQL server, browser compatibility beyond jsdom, security for production use, or real client acceptance.

## AI use and project status

Built with AI coding assistance; owner review is pending. The repository is an independently created demo, not client work or a shipped production system. No credentials, customer data, external APIs, paid services, or production deployments are used. Before any client use, add authentication/authorization, CSRF protections, operational logging, backup/recovery, deployment hardening and client-specific acceptance tests.
