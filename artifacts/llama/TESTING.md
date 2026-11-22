# Llama Premium — test-only demo

This website markets Llama Premium ($9.99 USD, monthly recurring). It is not a
working AI itinerary generator and does not grant account access. Webhook
handlers verify and log lifecycle events only; they do not persist customers or
provision subscriptions locally. Stripe is the source of truth.

## Configuration

Set these **server-side** environment variables. Never prefix them with `VITE_`
and never commit credentials.

- `STRIPE_SECRET_KEY`: your own `sk_test_…` key. Live and restricted keys are
  deliberately rejected, including after publishing.
- `STRIPE_PRICE_ID`: an existing, active test recurring Price ID (`price_…`).
  It must be USD 999 cents, per-unit licensed billing, monthly interval count 1.
  The application reads it; it never creates products or prices.
- `STRIPE_WEBHOOK_SECRET`: the `whsec_…` signing secret for this endpoint.
  This is required to receive webhooks, not to create a Checkout Session.
  It can be configured after the public endpoint URL is available; until then,
  signed webhook deliveries return 503 and are not processed.
- `APP_URL`: recommended explicit public HTTPS website URL, without a trailing
  slash. In Replit it otherwise uses the first runtime `REPLIT_DOMAINS` domain.
  Set it to the published URL when publishing; do not leave a preview URL.

The Stripe connector is not used as a fallback: Checkout always uses the exact
`STRIPE_SECRET_KEY` requested above and the official Stripe Node SDK.
There is no browser-side Stripe key or embedded payment form.

The landing page remains available with missing settings. Checkout fails
explicitly with HTTP 503 rather than simulating a payment.
Checkout needs the test API key and existing Price ID; webhook configuration
can be completed separately.

## Webhook setup

In your Stripe sandbox/test dashboard, register:

`https://YOUR-PUBLIC-DOMAIN/api/stripe/webhook`

Subscribe to:

- `checkout.session.completed`
- `invoice.paid`
- `invoice.payment_failed`
- `customer.subscription.updated`

Save that endpoint's signing secret in `STRIPE_WEBHOOK_SECRET`. Preview and
published endpoints have different signing secrets. Configure each separately.
Signature verification uses the raw body with Stripe's default timestamp
tolerance. Live events are rejected. Invalid signatures return 400.

For local forwarding, Stripe CLI can forward to the public preview endpoint:

```sh
stripe listen --forward-to https://YOUR-PREVIEW-DOMAIN/api/stripe/webhook
```

Use the CLI's signing secret while forwarding, not the dashboard endpoint's.

## Manual test checklist

1. Configure the variables and restart the API.
2. Click **Subscribe for $9.99/month**. A separate browser tab should open at
   `checkout.stripe.com`, showing test mode and $9.99 USD/month. The embedded
   preview stays on the Llama website. If your browser blocks the new tab, use
   the displayed **Open Stripe test Checkout in a new tab** link.
3. Use Stripe's test card `4242 4242 4242 4242`, a future expiry, and any test CVC.
   Use fictional test information only. Never enter real card details.
4. Return to `/success?session_id=cs_test_…`. The page verifies the Session via
   the server and displays the Session ID. Opening `/success` alone must not
   claim that payment succeeded.
5. Start a fresh checkout and use Stripe's back/cancel control. It should
   return to `/cancel` and allow retry.
6. For declined-payment behavior use Stripe test card `4000 0000 0000 0002`.
7. Send each subscribed event from Stripe or the CLI. Logs contain only event
   ID, event type and a test-mode flag, not customer/payment payloads.
8. Send an unsigned POST to the webhook: expect 400. Use a live key: checkout
   must return 503 without creating a Session.

Returning to the success URL is **not** proof of payment or access entitlement.
The server retrieves the Session before showing its status. No subscription
management/account portal is included in this minimal demo.

## Publishing

Keep **test** credentials in the published environment. Set `APP_URL` to the
published HTTPS URL and register its webhook in Stripe test mode, then set its
own signing secret. Do not switch to live credentials. No real payments are
supported by this application.

Checkout creation is rate-limited (15 requests per minute per connection IP).
In-memory rate limits reset on restart and are not shared between instances.
The server does not trust forwarded IP headers. This is a demo abuse guard, not
a production billing or entitlement system.
