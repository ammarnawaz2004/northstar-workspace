# Northstar Workspace

A customer request workspace built with Next.js App Router, TypeScript, Auth.js credentials, Prisma, and PostgreSQL. It demonstrates server-rendered reads, validated Server Actions, server-side authorization, role-aware queues, atomic status changes, and an audit trail.

## Run locally

Requirements: Node.js 20.9+, PostgreSQL 16+, npm.

1. Copy `.env.example` to `.env`; set unique `AUTH_SECRET`, `POSTGRES_PASSWORD`, `DEMO_ADMIN_PASSWORD`, and `DEMO_MEMBER_PASSWORD` values (each password at least 16 characters).
2. Create a local PostgreSQL database matching `DATABASE_URL`. If you change `POSTGRES_PASSWORD`, also update the password portion of `DATABASE_URL` to match.
3. Run `npm install`, `npx prisma migrate deploy`, and `npm run db:seed`.
4. Run `npm run dev` and sign in with `DEMO_ADMIN_EMAIL` and your local password.

Never put real credentials in Git. The seeded email uses the reserved `example.test` domain. Passwords are bcrypt hashed. Auth uses signed JWT sessions in secure, HttpOnly cookies in production. Every Server Action checks the session and ownership/role before writing. Production deployment must set HTTPS, a strong secret, a managed database, and backups.

## Design and boundaries

- Server Components own private database reads; dashboard responses are dynamic.
- Zod validates state-changing input at the server boundary.
- Database constraints enforce unique email, foreign keys, cascades, and owner/status query indexes.
- Ticket state and its audit event are written in one transaction.
- Members see their own requests. Administrators can review the full queue.
- `/api/health` provides a non-sensitive liveness response.

## Quality checks

`npm test`, `npm run lint`, and `npm run build`. CI runs these against PostgreSQL 16 and applies checked-in migrations. Add Playwright coverage for sign-in, cross-user denial, ticket creation, and transition history before a production launch.

## Known limits

This portfolio version has no public registration or email reset flow. The seed command provisions local fake administrator and member accounts; use your own local passwords and never publish them. For Docker, copy `.env.example` to `.env`, set the required secret values, run `docker compose up --build`, then run `docker compose run --rm app npx prisma migrate deploy` and `docker compose run --rm app npm run db:seed`. CI currently resolves dependency ranges because a lockfile could not be generated in the restricted development environment. Add a committed npm lockfile, rate limiting, MFA, session revocation, monitoring, and end-to-end browser tests before exposing it to real customers.
