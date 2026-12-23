# GuardianSense backend

Express API for the hospital, police and admin portals.

## Setup

1. Node 26. Run `npm install`.
2. Apply `supabase/migrations/` to your Supabase project and expose the `guardiansense` schema in its API settings. The migration also inserts made-up demo data and resets it every 15 minutes.
3. `cp .env.example .env` and fill it in.
4. `npm start` (or `npm run dev`), `npm test` (uses an in-memory fake database).

On Vercel, `server.js` exports the app (`vercel.json` selects the Express preset).

## Environment variables

| Name | Required | Meaning |
|------|----------|---------|
| `SUPABASE_URL` | yes | Project URL |
| `SUPABASE_KEY` | yes | Service-role/secret key; browser keys have no access to the tables |
| `SUPABASE_SCHEMA` | no | Database schema, default `public` |
| `JWT_SECRET` | yes | Signs login tokens: at least 32 random characters (`openssl rand -hex 32`), placeholders are refused |
| `DEMO_MODE` | no | `true` switches demo mode on |
| `PORT` | no | Default 5001 |
| `FRONTEND_URL`, `ADMIN_FRONTEND_URL`, `POLICE_FRONTEND_URL` | no | Allowed origins (hospital, admin, police); default localhost |

## Roles

| Role | Signs in at | May use |
|------|-------------|---------|
| public | - | `GET /api/health`, both logins, registration (`POST /api/hospitals`, `POST /api/police`; inactive until an admin approves) |
| `hospital` | `POST /api/auth/login` | `/api/hospitals`: its own record and dispatches, active incidents; change its password |
| `police` | `POST /api/auth/login` | `/api/police`: the same for its own station |
| `admin` | `POST /api/admin/login` | `/api/admin`, all of `/api/hospitals` and `/api/police` including list, status and delete |

Both logins allow 10 failed attempts per IP and email in 15 minutes (counted per server instance), then answer 429.

Send the token as `Authorization: Bearer <token>`.

## Demo mode

Registration, profile updates, deletion and password changes return 403. The demo logins (hospital 1, police station 1) cannot be switched off. Dispatch actions and other status changes work.
