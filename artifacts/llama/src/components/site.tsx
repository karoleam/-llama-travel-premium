import { useState, type ReactNode } from "react";
import { Link } from "wouter";
import { useCreateCheckout } from "@workspace/api-client-react";
import { ArrowRight, Loader2, AlertCircle, FlaskConical } from "lucide-react";

export function errorMessage(err: unknown): string {
  const data = (err as { data?: { error?: unknown } } | null)?.data;
  if (data && typeof data.error === "string" && data.error) return data.error;
  if (err instanceof Error && err.message) return err.message;
  return "Something went wrong reaching checkout. Please try again.";
}

export function SubscribeButton({ id, variant = "primary" }: { id: string; variant?: "primary" | "light" }) {
  const checkout = useCreateCheckout();
  const [error, setError] = useState<string | null>(null);
  const [redirecting, setRedirecting] = useState(false);
  const busy = checkout.isPending || redirecting;

  async function go() {
    if (busy) return;
    setError(null);
    try {
      const result = await checkout.mutateAsync();
      setRedirecting(true);
      window.location.assign(result.url);
    } catch (e) {
      setError(errorMessage(e));
    }
  }

  const styles =
    variant === "primary"
      ? "bg-primary text-primary-foreground shadow-[0_10px_30px_-10px_hsl(14_72%_45%/0.7)]"
      : "bg-[hsl(40_50%_97%)] text-secondary";

  return (
    <div className="flex flex-col items-start gap-3">
      <button
        type="button"
        onClick={go}
        disabled={busy}
        aria-busy={busy}
        data-testid={`button-subscribe-${id}`}
        className={`group inline-flex items-center gap-3 rounded-full px-7 py-4 text-base font-medium transition-transform duration-200 hover:-translate-y-0.5 active:translate-y-0 disabled:cursor-wait disabled:opacity-80 disabled:hover:translate-y-0 ${styles}`}
      >
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
        <span>{busy ? "Opening secure checkout..." : "Subscribe for $9.99/month"}</span>
        {!busy && <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />}
      </button>
      {error && (
        <div role="alert" data-testid={`text-checkout-error-${id}`} className="flex max-w-md items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            <strong className="font-medium">Checkout couldn't start.</strong> {error} You can try again in a moment.
          </span>
        </div>
      )}
    </div>
  );
}

export function TestBanner() {
  return (
    <div data-testid="banner-test-mode" className="flex items-center justify-center gap-2 bg-secondary px-4 py-2 text-center text-xs text-secondary-foreground">
      <FlaskConical className="h-3.5 w-3.5 shrink-0" />
      <span>Test mode: checkout uses Stripe test cards only. No real payments are taken.</span>
    </div>
  );
}

export function Logo() {
  return (
    <Link href="/" data-testid="link-home-logo" className="flex items-center gap-2">
      <span className="grid h-8 w-8 place-items-center rounded-full bg-primary font-display text-lg text-primary-foreground">L</span>
      <span className="font-display text-xl">Llama</span>
    </Link>
  );
}

export function Shell({ children, nav }: { children: ReactNode; nav?: ReactNode }) {
  return (
    <div className="grain min-h-[100dvh] bg-background text-foreground">
      <TestBanner />
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5 md:px-8">
        <Logo />
        {nav}
      </header>
      {children}
      <footer className="mx-auto mt-24 flex max-w-6xl flex-col gap-3 border-t px-5 py-10 text-sm text-muted-foreground md:flex-row md:justify-between md:px-8">
        <span>Llama Inc. — Thoughtful trips, without the late nights.</span>
        <span>Test-mode demo. No real charges are ever made.</span>
      </footer>
    </div>
  );
}
