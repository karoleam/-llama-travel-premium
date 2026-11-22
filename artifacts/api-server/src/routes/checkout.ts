import { Router, type IRouter } from "express";
import { rateLimit } from "express-rate-limit";
import Stripe from "stripe";
import { CreateCheckoutResponse, GetCheckoutParams, GetCheckoutResponse } from "@workspace/api-zod";
import { getAppUrl, getPriceId, getStripe, SetupError } from "../lib/stripe";

const router: IRouter = Router();
const checkoutLimiter = rateLimit({
  windowMs: 60_000,
  limit: 15,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { error: "Too many checkout requests. Please try again in a minute." },
});

router.use("/checkout", (_req, res, next) => {
  res.setHeader("Cache-Control", "no-store");
  next();
}, checkoutLimiter);

router.post("/checkout", async (req, res): Promise<void> => {
  try {
    const stripe = getStripe();
    const priceId = getPriceId();
    const appUrl = getAppUrl();
    // Read the supplied Price; never create or modify a Product or Price.
    const price = await stripe.prices.retrieve(priceId);
    if (
      price.livemode || !price.active || price.type !== "recurring" ||
      price.currency !== "usd" || price.unit_amount !== 999 ||
      price.recurring?.interval !== "month" || price.recurring.interval_count !== 1 ||
      price.billing_scheme !== "per_unit" || price.recurring.usage_type !== "licensed"
    ) {
      throw new SetupError("STRIPE_PRICE_ID must be an active test-mode recurring price of $9.99 USD per month.");
    }
    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      line_items: [{ price: priceId, quantity: 1 }],
      success_url: `${appUrl}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${appUrl}/cancel`,
      allow_promotion_codes: false,
    });
    if (session.livemode || !session.url || new URL(session.url).hostname !== "checkout.stripe.com") {
      throw new Error("Unexpected checkout response");
    }
    res.json(CreateCheckoutResponse.parse({ url: session.url }));
  } catch (error) {
    // Never log Stripe errors, payloads, customer fields, or secrets.
    req.log.warn({
      category: error instanceof SetupError ? "configuration" : "stripe_request",
      ...(error instanceof Stripe.errors.StripeError ? {
        stripeErrorType: error.type,
        stripeErrorCode: error.code,
        stripeStatusCode: error.statusCode,
      } : {}),
    }, "Test checkout unavailable");
    res.status(503).json({
      error: error instanceof SetupError ? error.message : "Stripe test checkout is unavailable. Please check the test key and recurring Price ID, then try again.",
    });
  }
});

router.get("/checkout/:sessionId", async (req, res): Promise<void> => {
  const parsed = GetCheckoutParams.safeParse(req.params);
  if (!parsed.success || !/^cs_test_[a-zA-Z0-9]+$/.test(parsed.data.sessionId)) {
    res.status(400).json({ error: "A valid test Checkout Session ID is required." });
    return;
  }
  try {
    const session = await getStripe().checkout.sessions.retrieve(parsed.data.sessionId);
    if (session.livemode || session.mode !== "subscription" || !session.status) {
      res.status(400).json({ error: "This is not a test subscription checkout." });
      return;
    }
    res.json(GetCheckoutResponse.parse({
      id: session.id,
      status: session.status,
      paymentStatus: session.payment_status,
      testMode: true,
    }));
  } catch (error) {
    res.status(error instanceof SetupError ? 503 : 400).json({
      error: error instanceof SetupError ? error.message : "Unable to verify this test Checkout Session.",
    });
  }
});

export default router;
