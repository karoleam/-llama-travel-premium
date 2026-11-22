import { Link } from "wouter";
import { Shell, SubscribeButton } from "@/components/site";

export default function Cancel() {
  return (
    <Shell>
      <main className="mx-auto max-w-2xl px-5 pt-10">
        <div className="rise rounded-[2rem] border bg-card p-8 md:p-12">
          <p className="text-sm uppercase tracking-[0.2em] text-primary">Checkout cancelled</p>
          <h1 className="font-display mt-4 text-4xl md:text-5xl">No problem. The trip can wait.</h1>
          <p className="mt-4 text-muted-foreground">You left checkout before finishing, so nothing was charged and no subscription was started. Whenever you're ready, pick up where you left off.</p>
          <div className="mt-8 flex flex-col gap-4">
            <SubscribeButton id="retry" />
            <Link href="/" data-testid="link-cancel-home" className="text-sm underline underline-offset-4 hover:text-primary">Return to the home page</Link>
          </div>
        </div>
      </main>
    </Shell>
  );
}
