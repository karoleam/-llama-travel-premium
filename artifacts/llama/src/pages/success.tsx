import { Link } from "wouter";
import { useGetCheckout, getGetCheckoutQueryKey } from "@workspace/api-client-react";
import { CheckCircle2, Clock, AlertTriangle, RotateCw } from "lucide-react";
import type { ReactNode } from "react";
import { Shell, errorMessage } from "@/components/site";

function Panel({ icon, title, children, tone }: { icon: ReactNode; title: string; children: ReactNode; tone: string }) {
  return (
    <div className="rise rounded-[2rem] border bg-card p-8 md:p-12">
      <div className={`grid h-12 w-12 place-items-center rounded-full ${tone}`}>{icon}</div>
      <h1 className="font-display mt-6 text-4xl md:text-5xl" data-testid="text-status-title">{title}</h1>
      <div className="mt-4 space-y-4 text-muted-foreground">{children}</div>
    </div>
  );
}

function SessionId({ id }: { id: string }) {
  return (
    <div className="rounded-xl bg-muted px-4 py-3">
      <p className="text-xs uppercase tracking-widest">Checkout Session ID</p>
      <p className="mt-1 break-all font-mono text-sm text-foreground" data-testid="text-session-id">{id}</p>
    </div>
  );
}

const home = (
  <Link href="/" data-testid="link-back-home" className="inline-flex rounded-full bg-primary px-6 py-3 text-primary-foreground transition-transform hover:-translate-y-0.5">
    Back to Llama
  </Link>
);

export default function Success() {
  const sessionId = new URLSearchParams(window.location.search).get("session_id") ?? "";
  const q = useGetCheckout(sessionId, {
    query: { enabled: !!sessionId, queryKey: getGetCheckoutQueryKey(sessionId), retry: false },
  });

  let body: ReactNode;
  if (!sessionId) {
    body = (
      <Panel icon={<AlertTriangle className="h-6 w-6" />} tone="bg-destructive/10 text-destructive" title="No checkout session found">
        <p>This page needs a session_id from checkout. We can't confirm anything without it.</p>
        {home}
      </Panel>
    );
  } else if (q.isLoading) {
    body = (
      <div className="rounded-[2rem] border bg-card p-8 md:p-12" data-testid="status-loading">
        <div className="h-12 w-12 animate-pulse rounded-full bg-muted" />
        <div className="mt-6 h-10 w-2/3 animate-pulse rounded-lg bg-muted" />
        <div className="mt-4 h-4 w-1/2 animate-pulse rounded bg-muted" />
        <p className="mt-6 text-sm text-muted-foreground">Verifying your test checkout...</p>
      </div>
    );
  } else if (q.isError) {
    body = (
      <Panel icon={<AlertTriangle className="h-6 w-6" />} tone="bg-destructive/10 text-destructive" title="We couldn't verify this checkout">
        <p data-testid="text-verify-error">{errorMessage(q.error)}</p>
        <SessionId id={sessionId} />
        <div className="flex flex-wrap gap-3">
          <button onClick={() => q.refetch()} data-testid="button-retry-verify" className="inline-flex items-center gap-2 rounded-full border px-6 py-3 text-foreground hover:bg-muted">
            <RotateCw className="h-4 w-4" /> Try again
          </button>
          {home}
        </div>
      </Panel>
    );
  } else if (q.data?.status === "complete") {
    body = (
      <Panel icon={<CheckCircle2 className="h-6 w-6" />} tone="bg-accent text-accent-foreground" title="Your test checkout is complete.">
        <p>Llama Premium test subscription confirmed. No real payment was taken.</p>
        <p className="text-sm" data-testid="text-payment-status">Payment status: {q.data.paymentStatus}{q.data.testMode ? " (test mode)" : ""}</p>
        <SessionId id={q.data.id} />
        {home}
      </Panel>
    );
  } else {
    const expired = q.data?.status === "expired";
    body = (
      <Panel icon={<Clock className="h-6 w-6" />} tone="bg-muted text-foreground" title={expired ? "This checkout expired" : "Checkout not finished yet"}>
        <p data-testid="text-checkout-status">
          Status: {q.data?.status ?? "unknown"}. {expired ? "Nothing was charged. Start a fresh checkout from the home page." : "We can't confirm a completed checkout yet."}
        </p>
        <SessionId id={sessionId} />
        <div className="flex flex-wrap gap-3">
          {!expired && (
            <button onClick={() => q.refetch()} data-testid="button-recheck" className="inline-flex items-center gap-2 rounded-full border px-6 py-3 text-foreground hover:bg-muted">
              <RotateCw className="h-4 w-4" /> Check again
            </button>
          )}
          {home}
        </div>
      </Panel>
    );
  }

  return (
    <Shell>
      <main className="mx-auto max-w-2xl px-5 pt-10">{body}</main>
    </Shell>
  );
}
