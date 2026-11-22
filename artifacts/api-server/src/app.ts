import express, { type Express } from "express";
import { existsSync } from "node:fs";
import path from "node:path";
import pinoHttp from "pino-http";
import router from "./routes";
import { logger } from "./lib/logger";
import { stripeWebhook } from "./routes/stripe-webhook";

const app: Express = express();

app.use(
  pinoHttp({
    logger,
    serializers: {
      req(req) {
        return {
          id: req.id,
          method: req.method,
          url: req.url?.split("?")[0],
        };
      },
      res(res) {
        return {
          statusCode: res.statusCode,
        };
      },
    },
  }),
);
// Signature verification requires the untouched body, before express.json().
app.post("/api/stripe/webhook", express.raw({ type: "application/json", limit: "256kb" }), stripeWebhook);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api", router);
// Never let an unknown API URL fall through to the website's HTML.
app.use("/api", (_req, res) => {
  res.status(404).json({ error: "API route not found." });
});

// Opt in only for the single-service deployment. Replit development keeps its
// existing separate Vite frontend and API workflows.
if (process.env.SERVE_FRONTEND === "true") {
  const publicDir = path.resolve(import.meta.dirname, "../../llama/dist/public");
  const indexFile = path.join(publicDir, "index.html");
  if (!existsSync(indexFile)) {
    throw new Error("Frontend build missing. Run pnpm run build:render before starting the Render service.");
  }
  app.use(express.static(publicDir, { index: false, dotfiles: "deny" }));
  app.get("/{*page}", (req, res, next) => {
    // Client-side routes need index.html on direct visits and refreshes, but a
    // missing asset should remain a real 404, not an HTML response with 200.
    if (path.extname(req.path) || !req.accepts("html")) {
      next();
      return;
    }
    res.setHeader("Cache-Control", "no-cache");
    res.sendFile(indexFile);
  });
}

export default app;
