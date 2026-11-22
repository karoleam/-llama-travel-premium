# Llama Inc.

Professional marketing website for Llama Premium, an AI travel planning subscription, with a publicly accessible Stripe test-mode checkout demo.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

_Populate as you build — short repo map plus pointers to the source-of-truth file for DB schema, API contracts, theme files, etc._

## Architecture decisions

_Populate as you build — non-obvious choices a reader couldn't infer from the code (3-5 bullets)._

## Product

- One plan: Llama Premium, $9.99 USD per month, monthly recurring.
- Landing page, Stripe-hosted Checkout, and separate success/cancellation pages.
- This is a billing demo, not a functioning AI travel planner or account entitlement system.

## User preferences

- Test mode only, including when published. Never process real payments.
- This is a Stripe test-mode interview assignment; use Render for hosting rather than activating a live Stripe account.
- Use the official Stripe Node SDK with `STRIPE_SECRET_KEY`, `STRIPE_PRICE_ID`, and `STRIPE_WEBHOOK_SECRET` on the server.
- Reuse the user's existing recurring Price ID; do not create Stripe products or prices.
- Keep implementation minimal and readable; no mock payments or embedded checkout.

## Gotchas

_Populate as you build — sharp edges, "always run X before Y" rules._

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
- See `artifacts/llama/TESTING.md` for Stripe configuration, test cards, webhook setup, and publishing checks.
- See `RENDER_DEPLOYMENT.md` for the single-service Render build/start commands, environment variables, and review-before-deploy checklist.
