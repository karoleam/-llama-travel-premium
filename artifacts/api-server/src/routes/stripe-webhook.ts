import type { Request, Response } from "express";
import type Stripe from "stripe";
import { getStripe, getWebhookSecret, SetupError } from "../lib/stripe";

/**
 * Debug-only event handling: no entitlements, emails or other side effects.
 * Stripe retries and duplicate deliveries are therefore safe.
 */
export function stripeWebhook(req: Request, res: Response): void {
  res.setHeader("Cache-Control", "no-store");
  const signature = req.get("stripe-signature");
  if (!signature || !Buffer.isBuffer(req.body)) {
    res.status(400).json({ error: "A Stripe signature and raw request body are required." });
    return;
  }
  let event: Stripe.Event;
  try {
    event = getStripe().webhooks.constructEvent(req.body, signature, getWebhookSecret());
  } catch (error) {
    req.log.warn({ category: error instanceof SetupError ? "configuration" : "signature" }, "Webhook rejected");
    res.status(error instanceof SetupError ? 503 : 400).json({
      error: error instanceof SetupError ? "Test webhook is not configured." : "Invalid webhook signature.",
    });
    return;
  }
  if (event.livemode) {
    res.status(400).json({ error: "Only test-mode events are accepted." });
    return;
  }
  // Allowlist log fields: no full event, invoice, subscription or customer data.
  const context = { eventId: event.id, eventType: event.type, testMode: true };
  switch (event.type) {
    case "checkout.session.completed":
      req.log.info(context, "Test subscription checkout completed");
      break;
    case "invoice.paid":
      req.log.info(context, "Test subscription invoice paid");
      break;
    case "invoice.payment_failed":
      req.log.warn(context, "Test subscription invoice payment failed");
      break;
    case "customer.subscription.updated":
      req.log.info(context, "Test subscription updated");
      break;
    default:
      req.log.debug(context, "Unhandled test event acknowledged");
  }
  res.json({ received: true });
}
