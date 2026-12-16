# Northstar Workspace

Northstar Workspace is a shared customer support desk. Members create requests, follow progress, and talk with support in a request thread. Support administrators manage the queue, assign an owner, share private team notes, and record decisions in an activity history.

## Stack

- Next.js App Router and React Server Components
- TypeScript and Zod validation
- Auth.js credentials, bcrypt password hashing, and role-based access
- Prisma ORM and PostgreSQL
- Vitest, ESLint, Docker Compose, and GitHub Actions

## Run locally with Docker

Requirements: Node.js 20.9+, Docker Desktop with its engine running, and npm.

1. Copy `.env.example` to `.env` and set local-only values for the database password, Auth.js secret, and demo account passwords. Use long, unique values; do not commit `.env`.
2. Install JavaScript dependencies with `npm ci`.
3. Start PostgreSQL: `docker compose up -d db`.
4. Apply database migrations from the project root: `npx prisma migrate deploy`.
5. Add fictional admin/member demo accounts: `npm run db:seed`.
6. Start the development server: `npm run dev`; open `http://localhost:3000`.
7. Create a member account at `/signup`, or use the seeded demo admin credentials from your private local `.env`.

The database is published on host port 5434 to avoid clashing with other local PostgreSQL projects. Do not share or commit `.env` values. Seeded email addresses use the reserved `example.test` domain.

## Design and security

- Public registration always creates a `MEMBER`; it cannot grant administrator access.
- Members can create requests and read only their own tickets. Only administrators can update ticket status; the server checks the role on every update.
- Passwords are bcrypt-hashed. Authentication failures do not disclose whether an email exists. Password recovery uses hashed, one-use 30-minute tokens; local development displays the link in the app. Production recovery stays disabled until an SMTP provider is configured.
- Zod validates every state-changing action on the server. Ticket updates and audit events are written transactionally.
- Admins see the full queue; members see their own request history. Search and status filters run in the workspace UI.
- Administrators can assign each request to a support teammate. Assignment changes are recorded in the activity history.
- Members and support teammates can exchange public replies in a persistent request conversation. Administrators can add internal notes that are excluded from member queries and visible only to administrators.
- Database constraints enforce unique email, foreign keys, and query indexes.
- `/api/health` returns a non-sensitive liveness response.

## Checks

Run `npm test`, `npm run lint`, and `npm run build`. GitHub Actions runs the same checks against PostgreSQL and applies migrations.

Before production use, configure SMTP for password recovery and email verification, add rate limiting and MFA for administrators, monitoring, backups, and browser-based end-to-end tests. Use HTTPS, a strong deployment secret, and a managed database for deployment.

## Docker application

For the containerized production app, configure the private `.env`, then run `docker compose up --build -d`. Apply migrations and seed inside the app container with `docker compose run --rm app npx prisma migrate deploy` and `docker compose run --rm app npm run db:seed`. Open `http://localhost:3000`.
