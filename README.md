## ERP Pulse — Task Tracker (React + Supabase)

Modern task tracking dashboard with roles, Kanban, reports, daily logs, and Supabase authentication. Built with Vite, React, TypeScript, Tailwind CSS, and shadcn-ui.

### Demo/Overview
- Authentication (email/password via Supabase)
- Role-based experience: Admin, Coordinator, User
- Tasks listing with filters and search
- Kanban board (New, In Progress, On Hold, In Review, Completed)
- Create/assign tasks, set priorities (P1–P4), track estimates
- Per-task details modal with updates
- Daily logs and attachments (via Supabase Storage)
- Reports and basic user management


## Tech Stack
- Vite + React 18 + TypeScript
- Tailwind CSS + shadcn-ui (Radix primitives)
- Supabase (Auth, Postgres, Storage)
- TanStack Query for data fetching/caching


## Getting Started

### Prerequisites
- Node.js 18+ and npm
- A Supabase project

### 1) Clone and install
```bash
git clone <your-repo-url>
cd <repo>
npm install
```

### 2) Configure environment
Create a `.env` file based on `env.example`:
```env
VITE_SUPABASE_PROJECT_ID=...
VITE_SUPABASE_PUBLISHABLE_KEY=...
VITE_SUPABASE_URL=https://<project>.supabase.co
```
Note: `src/integrations/supabase/client.ts` reads these variables and includes safe fallbacks. Prefer real environment values for production.

### 3) Initialize database
Apply SQL from `supabase/migrations/` in your Supabase SQL Editor (top → bottom). This creates tables like `profiles`, `tasks`, `daily_logs`, attachments storage bucket, and policies.

If you hit issues, see `DATABASE_SETUP.md` (Troubleshooting section).

### 4) Run locally
```bash
npm run dev
```
Open the printed local URL. Use “Sign Up” to create an account. The app redirects to the dashboard after login.

### 5) Build and preview
```bash
npm run build
npm run preview
```


## Available Scripts
- `npm run dev`: Start Vite dev server
- `npm run build`: Production build
- `npm run preview`: Preview the production build
- `npm run lint`: Lint the project


## Application Structure
```
src/
  pages/                # Route-based pages (dashboard, tasks, kanban, reports, users, auth)
  components/           # UI and feature components (cards, badges, dialogs, forms)
  context/AppContext.tsx# App state: tasks/users data and helpers
  hooks/useAuth.tsx     # Auth/session + profile via Supabase
  integrations/supabase # Supabase client and generated types
```

Key routes (see `src/App.tsx`):
- `/auth`: Sign in / Sign up
- `/`: Role-based dashboard
- `/tasks`: All tasks with filters and search
- `/tasks/new`: Create task (coordinator)
- `/my-tasks`: User’s assigned tasks
- `/available-tasks`: Unassigned tasks users can claim
- `/kanban`: Kanban board across statuses
- `/reports`: Reports overview
- `/users`: Basic user management
- `/admin/tasks`: Admin task management view
- `/profile`: Profile


## Roles & Permissions (high level)
- Admin: Full visibility and admin management (`/admin/tasks`)
- Coordinator: Create/manage tasks they request, filter and assign
- User: Claim tasks, update progress, log daily updates

Note: Enforcement relies on Supabase RLS and app-side checks. Review your policies after applying migrations.


## Supabase Configuration
Set the following environment variables (local and hosting provider):
- `VITE_SUPABASE_PROJECT_ID`
- `VITE_SUPABASE_PUBLISHABLE_KEY`
- `VITE_SUPABASE_URL`

Storage bucket and policies are created by migrations. If you see “bucket already exists” or policy errors, re-run using the updated idempotent migrations and see `DATABASE_SETUP.md`.


## Deployment
Deploy easily on Vercel.

1. Push to GitHub, then import into Vercel
2. Framework: Vite; Build: `npm run build`; Output: `dist`
3. Add environment variables listed above
4. Add your deployed domain to Supabase Allowed Origins

Detailed steps and checklist: see `DEPLOYMENT.md`.


## Contributing
1. Create a feature branch
2. Commit with clear messages
3. Open a PR and include any migration notes if schema changes


## License
MIT (or your preferred license)
