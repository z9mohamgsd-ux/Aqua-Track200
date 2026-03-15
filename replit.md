# AquaTrack Water Monitoring Dashboard

## Overview

Full-stack IoT water quality monitoring system. React + Vite frontend, Express backend, PostgreSQL database.

## Email (SMTP) — Pending Setup

OTP verification codes currently fall back to **server console logs** (no real email sent).
To enable real email delivery, choose one of:

- **Option A — Gmail App Password**: Add secrets `SMTP_HOST=smtp.gmail.com`, `SMTP_PORT=587`, `SMTP_USER=you@gmail.com`, `SMTP_PASS=<16-char app password>`. Generate the app password at https://myaccount.google.com/apppasswords.
- **Option B — Resend** (recommended): Connect the Resend integration via Replit Integrations panel, then update `emailService.js` to use Resend's API. The Resend integration was proposed but dismissed on 2026-03-15.
- **Option C — SendGrid**: Connect the SendGrid integration via Replit Integrations panel, then update `emailService.js`.

## Default Owner Account

- **Email**: `owner@aquatrack.io`
- **Password**: `AquaOwner2026!`
- **Role**: `owner` (promoted directly in DB)
- Change the password after first login.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5 with Socket.IO (real-time)
- **Database**: PostgreSQL + raw pg pool (backend uses `src/db.js`)
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **Frontend**: React + Vite, React Router v7, Tailwind CSS v4, Shadcn UI
- **Maps**: Leaflet + React Leaflet
- **Auth**: JWT (jsonwebtoken + bcryptjs), optional Google OAuth

## Structure

```text
artifacts-monorepo/
├── artifacts/
│   ├── api-server/         # Express API (port 8080, served at /api)
│   │   ├── src/db.js               # pg Pool connected via DATABASE_URL
│   │   ├── src/middleware/auth.js  # JWT verifyToken + requireRole
│   │   ├── src/controllers/        # sensorController.js
│   │   ├── src/services/           # emailService, socketService, validationService
│   │   └── src/routes/             # authRoutes, sensorRoutes, ticketRoutes, userRoutes
│   └── aquatrack/          # React + Vite frontend (port 19907, served at /)
│       └── src/
│           ├── pages/              # Dashboard, Map, Devices, History, Alerts, Settings, Tickets, Auth
│           ├── components/         # Dashboard, Layout, Map, Alerts, Devices, UI (Shadcn)
│           ├── contexts/           # AuthContext, ThemeContext
│           ├── services/api.ts     # Typed API client
│           ├── hooks/              # useWebSocket
│           └── types/index.ts      # Shared TypeScript types
├── lib/
│   ├── api-spec/           # OpenAPI spec + Orval codegen
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas
│   └── db/                 # Drizzle ORM (unused by backend, schema reference)
└── scripts/                # Utility scripts
```

## Database Schema (PostgreSQL)

All tables created via raw SQL on the Replit PostgreSQL database:

| Table | Purpose | Key columns |
|-------|---------|-------------|
| `users` | Accounts | id, email, password_hash, role (user/admin/owner), status, provider, otp |
| `devices` | IoT sensors | id, deviceId, name, api_secret, owner_id, status, last_seen |
| `sensor_readings` | Water quality data | device_id, ph, temperature, turbidity, conductivity, lat/lon, recorded_at |
| `alert_rules` | User-defined thresholds | user_id, parameter, min_value, max_value |
| `active_alerts` | Triggered alerts | device_id, rule_id, parameter, value, type (low/high), message, resolved_at |
| `tickets` | Support tickets | user_id, status, priority, subject, description, assigned_to, created_by_role |
| `ticket_messages` | Ticket replies | ticket_id, sender_id, sender_role, message |

## Environment Variables Required

- `DATABASE_URL` — PostgreSQL connection string (set automatically by Replit)
- `JWT_SECRET` — Secret for signing auth tokens
- `SUPABASE_URL` — Supabase project URL (optional, for Supabase migration)
- `SUPABASE_ANON_KEY` — Supabase public anon key (optional)
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` — Email (optional, console fallback if missing)

## User Roles

- **user** — Can register devices, view their own data, submit tickets
- **admin** — Manages all tickets, views all data  
- **owner** — Full system access including control panel

## API Routes

All routes under `/api`:
- `POST /api/auth/register` — Create account
- `POST /api/auth/login` — Sign in (returns JWT)
- `POST /api/sensor-data` — IoT device posts readings (uses deviceId + api_secret)
- `GET /api/sensor-data/latest` — Latest readings per device (auth required)
- `GET /api/devices` — List user's devices
- `POST /api/devices` — Register new device
- `GET /api/alerts` — Active alerts
- `GET /api/tickets` — Support tickets (filtered by role)
- `GET /api/users` — User management (admin/owner only)
