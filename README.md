# Flight Tracker

A Next.js prototype for searching Google Flights data in HKD and receiving a verified-email price alert.

## Local setup

1. Copy `.env.example` to `.env.local` and populate the required credentials.
2. Install dependencies with `npm install`.
3. Generate and apply the Neon schema with `npm run db:generate` and `npm run db:migrate`.
4. Start the app with `npm run dev`.

## Commands

```sh
npm run dev        # local development server
npm run lint       # ESLint checks
npm run typecheck  # TypeScript checks
npm test           # unit tests
npm run build      # production build
npm run db:generate
npm run db:migrate
```

## Services and deployment

Create a Neon Postgres database through the Vercel Marketplace and set `DATABASE_URL`. Add SerpApi, Resend, app URL, and cron-secret variables from `.env.example` in Vercel for both Preview and Production. Verify the Resend sender domain before production email delivery.

Vercel invokes `/api/cron/price-check` at `01:00 UTC` daily. The endpoint requires `CRON_SECRET`; manual calls must provide `Authorization: Bearer <CRON_SECRET>`.

## GitHub handoff

After validation, upload the project with:

```sh
git init
git add .
git commit -m "feat: build flight tracker prototype"
gh auth login
gh repo create flight-tracker --private --source . --remote origin --push
```

Import that GitHub repository into Vercel and select the Neon integration. Do not commit `.env.local` or service keys.
