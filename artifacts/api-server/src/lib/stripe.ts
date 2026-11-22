import Stripe from "stripe";

export class SetupError extends Error {}

/** Never use connector credentials or switch to live mode implicitly. */
export function getStripe(): Stripe {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key?.startsWith("sk_test_")) {
    throw new SetupError("Test checkout is not configured. Add a Stripe test-mode STRIPE_SECRET_KEY.");
  }
  return new Stripe(key, { maxNetworkRetries: 1, timeout: 15000 });
}

export function getPriceId(): string {
  const id = process.env.STRIPE_PRICE_ID;
  if (!id || !/^price_[a-zA-Z0-9]+$/.test(id)) {
    throw new SetupError("Test checkout is not configured. Add the existing Llama Premium STRIPE_PRICE_ID.");
  }
  return id;
}

export function getWebhookSecret(): string {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret?.startsWith("whsec_")) {
    throw new SetupError("Test checkout is not configured. Add STRIPE_WEBHOOK_SECRET.");
  }
  return secret;
}

/** Fixed, server-owned redirect destination; never trust Origin/Host headers. */
export function getAppUrl(): string {
  const domain = process.env.REPLIT_DOMAINS?.split(",")[0]?.trim();
  const raw = process.env.APP_URL || (domain ? `https://${domain}` : undefined);
  if (!raw) throw new SetupError("Set APP_URL to this website's public HTTPS URL.");
  const url = new URL(raw);
  if (url.protocol !== "https:" || url.username || url.password || url.search || url.hash) {
    throw new SetupError("APP_URL must be this website's public HTTPS URL.");
  }
  return url.href.replace(/\/$/, "");
}
