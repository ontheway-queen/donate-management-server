# UK Fire Safety Server

Express, strict TypeScript, Knex and PostgreSQL backend following PROJECT_ARCHITECTURE.md. Authentication supports `admin`, `assessor`, and `user`.

## Run locally

1. Install dependencies with `npm ci` (Node.js 22 or later).
2. Configure `.env` with your PostgreSQL credentials and create the `uk_fire_safety` database. A local `.env` with random, separate JWT secrets has been generated. For a fresh checkout copy `.env.example` and replace all six secret placeholders with distinct random secrets of at least 32 characters.
3. Run `npm run migrate`.
4. Create the initial administrator by setting `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` in your shell and running `npm run admin:create`. The password must be 12–72 UTF-8 bytes. Do not commit credentials.
5. Run `npm run dev`. The default server address is http://localhost:8000.

Production: `npm run build` followed by `npm start`. Set `NODE_ENV=production`, configure the client origin and use HTTPS. Proxy trust is disabled by default; configure it explicitly for your deployment before relying on IP-based rate limits behind a proxy.

## Authentication API

Each role has a base path `/api/v1/auth/admin`, `/api/v1/auth/assessor`, or `/api/v1/auth/user`.

| Method | Path | Body / authorization |
| --- | --- | --- |
| POST | `/login` | `email`, `password` |
| POST | `/register` | `name`, `email`, `password`; admin and assessor registration require an admin access token |
| POST | `/refresh` | `refreshToken`; rotates the refresh token atomically |
| POST | `/logout` | `refreshToken`; revokes that refresh session |
| GET | `/me` | `Authorization: Bearer <access token>` matching the route role |

Public registration always creates a user and rejects a supplied role field. Emails are normalized and unique across all roles. Login returns `token`, `refreshToken`, and a safe account profile. Send the access token in the Authorization header; refresh tokens are returned in JSON, not cookies. Access tokens expire after 15 minutes, refresh tokens after 7 days. Logout revokes the refresh session; an already issued access token remains valid until expiry. Disabled accounts are rejected immediately. Store tokens securely in the client. Expired refresh-token rows can be periodically purged by the deployment operator.

Use `new AuthChecker().requireRole('admin')` (or `assessor` / `user`) to protect future feature routes. Roles are exact matches; admins do not implicitly access assessor or user routes.

`GET /health` is a process liveness check, not a database readiness check. Optional S3 upload support is included with private objects and 10 MB / 10-file request limits; no upload route is exposed yet.

## Verification

- `npm run lint`: strict TypeScript checking.
- `npm test`: build and HTTP integration tests using an in-memory PostgreSQL emulator. Tests cover all three roles, protected registration, cross-role denial, password checks, inactive accounts, refresh rotation and logout.
- `npm run build`: production compilation.

Tests do not connect to or modify your configured PostgreSQL database. Run migrations against a real PostgreSQL instance before use.
