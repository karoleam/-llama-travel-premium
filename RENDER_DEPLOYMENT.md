# Render deployment — Llama Premium test-only demo

This document prepares deployment; it does not authorize or perform deployment.
The existing React website and Express API run together as **one Node web
service**, using the official Stripe SDK and your manually managed **test** key.
No Replit Stripe connection, live Stripe account, database, or Stripe publishable
key is needed by this application's current code.

## What changed

- `pnpm run build:render` typechecks the shared libraries, API and website,
  builds the existing frontend at `/`, and bundles the API.
- `pnpm run start:render` runs Express in production with static frontend
  serving enabled. Express binds to `0.0.0.0` and the runtime `PORT`.
- `/api/*` remains API-only, including the raw-body Stripe webhook route.
- Direct visits and refreshes on `/success` and `/cancel` serve the website.
- The existing separate Replit development workflows remain unchanged.
- Live secret keys, live prices and live webhook events are still rejected.

## 1. Review and put the repository on GitHub

After approving these changes, push the **whole repository**, including
`pnpm-lock.yaml`, `pnpm-workspace.yaml`, the `lib` packages, and both
`artifacts/api-server` and `artifacts/llama`. Do not upload Secrets or `.env`
files. Do not use a public repository unless you intend to share its source.
GitHub authentication and creating/pushing a repository are separate actions;
none have been performed by preparing this guide.

## 2. Create one Render Web Service

When you are ready to authorize deployment:

1. In Render, choose **New → Web Service** and connect the repository.
2. Choose the branch containing these reviewed changes.
3. Select the **Node** runtime, not Static Site or Docker.
4. Leave **Root Directory empty** so commands run at the repository root.
5. Set:

   | Setting | Value |
   | --- | --- |
   | Build Command | `pnpm install --frozen-lockfile --prod=false && pnpm run build:render` |
   | Start Command | `pnpm run start:render` |
   | Health Check Path | `/api/healthz` |
   | Auto-Deploy | Off initially; deploy reviewed changes manually |

6. The repository requests Node 24 and pnpm 10.26.1. Ensure Render uses those
   versions. If an existing service has a conflicting `NODE_VERSION`, select
   a Node 24 version. Do not change Stripe variables to resolve build problems.
7. Review Render's region and instance pricing before creating the service.
   A free instance, if available, can sleep when idle and delay webhook
   responses during cold starts. A small paid instance avoids free-tier
   sleeping for a scheduled interview demo. No paid service has been created.

The build intentionally installs development dependencies: Vite, TypeScript,
and esbuild are build tools. Only the two application packages are built; the
mockup sandbox is not started or published.

## 3. Add environment variables securely in Render

Replit Secrets do **not** automatically transfer to another provider. Add the
following in the Render service's **Environment** settings. Enter secret values
directly in Render; do not paste them into chat, repository files, or build
commands.

| Variable | Value / purpose |
| --- | --- |
| `NODE_ENV` | `production` — optimized server behavior, **not** Stripe live mode |
| `STRIPE_SECRET_KEY` | The existing sandbox/test secret key, starting `sk_test_` |
| `STRIPE_PRICE_ID` | `price_1Uc8cC08ZVhvYuS7oEOE52Vx` |
| `STRIPE_WEBHOOK_SECRET` | The existing `whsec_` secret for the Stripe test destination you will later point at Render |
| `APP_URL` | The service's actual public HTTPS URL, e.g. the URL Render assigns; no query string or fragment |

Render supplies `PORT`; do not copy Replit's port or override it. The start
command supplies `SERVE_FRONTEND=true`; you do not need to enter it separately.
`BASE_PATH=/` is set only during the frontend build.

Once Render assigns the real service URL, set `APP_URL` to that exact URL and
restart/redeploy as needed before testing Checkout. Do not use the old
`.replit.dev` address. No service URL has been reserved or invented here.

Do **not** add `sk_live_` keys. `production` in the Node environment means
production hosting, not live Stripe payments. The existing application rejects
live keys even on Render.

Do **not** add secrets with a `VITE_` prefix: those could enter browser bundles.
This demo does not need `STRIPE_PUBLISHABLE_KEY`, `DATABASE_URL`, or
`SESSION_SECRET`. All frontend API calls remain same-origin `/api` calls.

## 4. Deploy only after approval, then verify without paying

Creating the service or selecting **Manual Deploy → Deploy latest commit**
starts deployment and may incur hosting charges. Do not do this until approved.

After an approved deployment:

1. Visit `/api/healthz`; expect HTTP 200 with JSON health status.
2. Visit `/`, `/success`, and `/cancel`; verify the existing website renders.
   `/success` without a Session ID must not claim payment succeeded.
3. Click **Subscribe for $9.99/month**. Stripe should open in a separate tab,
   display **Sandbox**, and show **Llama Premium at $9.99 USD per month**.
   Stop without entering payment details or submitting a payment.
4. An unsigned POST to `/api/stripe/webhook` should reach Express and return
   HTTP 400 for the missing signature, **not** a Replit authentication redirect.
5. Unknown API routes must return a JSON 404, not the website's HTML.

## 5. Webhook destination changes are deferred

This preparation does **not** modify your Stripe destination.

After deployment and separate approval, update the **existing test webhook
destination's URL** to:

```text
<actual Render HTTPS URL>/api/stripe/webhook
```

Keep the same destination's matching signing secret in Render. If you instead
create a new destination, it has its own signing secret; the existing secret
cannot verify events from that new destination. No webhook endpoints or
secrets have been created, rotated, or changed here.

The handler logs `checkout.session.completed`, `invoice.paid`,
`invoice.payment_failed`, and `customer.subscription.updated`. It currently
does not persist entitlements and has no explicit
`customer.subscription.deleted` handler. Deploying does not change that scope.

## Notes and troubleshooting

- Missing frontend build: run the build command from the repository root.
  Startup fails explicitly rather than serving a blank website.
- Missing or live Stripe key: the website still loads, but Checkout refuses to
  create a Session.
- Wrong `APP_URL`: Checkout return URLs point to the wrong site. Correct the
  server-side value, not the frontend source.
- There is an existing rate-limiter warning about forwarded IP headers.
  Limits intentionally use the connection IP, which can be shared behind
  Render's proxy. This remains a conservative demo guard, not a distributed
  production rate limiter. Wait a minute after HTTP 429 responses.
- No new dependencies, Stripe objects, or account changes are required.

Official references:
- https://render.com/docs/deploy-node-express-app
- https://render.com/docs/node-version
- https://render.com/docs/web-services#port-binding
