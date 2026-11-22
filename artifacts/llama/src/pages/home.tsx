import { Compass, Clock, Heart, Map, Check } from "lucide-react";
import { Shell, SubscribeButton } from "@/components/site";

const benefits = [
  { icon: Clock, title: "Evenings back", body: "Tell Llama where and how you like to travel. Skip the forty open tabs and the spreadsheet you never finish." },
  { icon: Heart, title: "Shaped around you", body: "Slow mornings, late dinners, one museum a day at most. Your pace and taste lead every suggestion." },
  { icon: Map, title: "Days that flow", body: "Neighbourhoods grouped sensibly, travel time accounted for, and room left for the detour you'll love." },
  { icon: Compass, title: "Curiosity first", body: "The bakery locals queue at, the overlook at dusk, the market that only runs on Thursdays." },
];

const preview = [
  { time: "08:30", place: "Café de la Paix, San Telmo", note: "Medialunas and a cortado before the antique stalls open." },
  { time: "11:00", place: "Feria de San Telmo", note: "Wander Defensa street; Sundays only, so it leads the day." },
  { time: "14:15", place: "Lunch in a parrilla, Palermo", note: "A 22-minute ride. Book ahead for the terrace." },
  { time: "19:40", place: "Tango at a neighbourhood milonga", note: "Watch first. Join if the mood takes you." },
];

export default function Home() {
  return (
    <Shell
      nav={
        <a href="#plan" data-testid="link-nav-plan" className="rounded-full border px-4 py-2 text-sm transition-colors hover:bg-muted">
          $9.99/month
        </a>
      }
    >
      <section className="mx-auto grid max-w-6xl items-center gap-12 px-5 pt-6 md:grid-cols-[1.1fr_1fr] md:px-8 md:pt-14">
        <div>
          <p className="rise text-sm uppercase tracking-[0.2em] text-primary">AI travel planning assistant</p>
          <h1 className="rise font-display mt-5 text-5xl leading-[1.02] md:text-7xl" style={{ animationDelay: "80ms" }}>
            The trip you've been imagining, <em className="text-primary">already planned.</em>
          </h1>
          <p className="rise mt-6 max-w-lg text-lg text-muted-foreground" style={{ animationDelay: "160ms" }}>
            Llama turns a few lines about you into a thoughtful, personal itinerary. Less researching. More looking forward to it.
          </p>
          <div className="rise mt-9" style={{ animationDelay: "240ms" }}>
            <SubscribeButton id="hero" />
            <p className="mt-3 text-sm text-muted-foreground">One plan. Cancel anytime. Test mode only.</p>
          </div>
        </div>
        <div className="rise relative" style={{ animationDelay: "200ms" }}>
          <img src={`${import.meta.env.BASE_URL}hero.jpg`} alt="A llama overlooking terraced hills at golden hour" className="aspect-[4/5] w-full rounded-[2rem] object-cover shadow-[0_40px_80px_-40px_hsl(188_45%_22%/0.6)]" />
          <div className="drift absolute -bottom-6 -left-4 max-w-[15rem] rounded-2xl border bg-card p-4 shadow-lg md:-left-10">
            <p className="text-xs uppercase tracking-widest text-muted-foreground">Preview</p>
            <p className="font-display mt-1 text-lg leading-tight">Cusco, 5 days, unhurried</p>
            <p className="mt-1 text-sm text-muted-foreground">Altitude-friendly first day included.</p>
          </div>
        </div>
      </section>

      <section className="mx-auto mt-32 max-w-6xl px-5 md:px-8">
        <h2 className="font-display max-w-2xl text-4xl md:text-5xl">Planning should feel like the start of the trip.</h2>
        <div className="mt-12 grid gap-px overflow-hidden rounded-3xl border bg-border sm:grid-cols-2">
          {benefits.map((b, i) => (
            <div key={b.title} data-testid={`card-benefit-${i}`} className="group bg-card p-8 transition-colors hover:bg-accent/50">
              <b.icon className="h-6 w-6 text-primary transition-transform group-hover:-rotate-6" />
              <h3 className="font-display mt-5 text-2xl">{b.title}</h3>
              <p className="mt-2 text-muted-foreground">{b.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto mt-32 grid max-w-6xl gap-12 px-5 md:grid-cols-[1fr_1.2fr] md:px-8">
        <div>
          <p className="text-sm uppercase tracking-[0.2em] text-primary">How it works</p>
          <ol className="mt-6 space-y-8">
            {["Describe the trip: where, when, who, and what makes you happy.", "Llama drafts a day-by-day plan with reasons, not just lists.", "Adjust anything. Swap a museum for a long lunch. It rebalances."].map((s, i) => (
              <li key={i} className="flex gap-5">
                <span className="font-display text-3xl text-primary/60">0{i + 1}</span>
                <p className="pt-2 text-lg">{s}</p>
              </li>
            ))}
          </ol>
        </div>
        <div className="rounded-3xl bg-secondary p-6 text-secondary-foreground md:p-8" data-testid="card-itinerary-preview">
          <div className="flex items-center justify-between">
            <p className="font-display text-2xl">Buenos Aires, Sunday</p>
            <span className="rounded-full border border-secondary-foreground/30 px-3 py-1 text-xs uppercase tracking-widest">Example preview</span>
          </div>
          <p className="mt-1 text-sm opacity-70">Illustrative sample only. Not a live planner.</p>
          <ul className="mt-6 space-y-5 border-l border-secondary-foreground/20 pl-5">
            {preview.map((p) => (
              <li key={p.time} className="relative">
                <span className="absolute -left-[25px] top-1.5 h-2 w-2 rounded-full bg-primary" />
                <p className="font-mono text-xs opacity-70">{p.time}</p>
                <p className="font-medium">{p.place}</p>
                <p className="text-sm opacity-75">{p.note}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="plan" className="mx-auto mt-32 max-w-6xl scroll-mt-10 px-5 md:px-8">
        <div className="grid overflow-hidden rounded-[2rem] border bg-card md:grid-cols-2">
          <div className="p-8 md:p-12">
            <p className="text-sm uppercase tracking-[0.2em] text-primary">The only plan</p>
            <h2 className="font-display mt-3 text-4xl">Llama Premium</h2>
            <p className="mt-4 flex items-baseline gap-2" data-testid="text-price">
              <span className="font-display text-6xl">$9.99</span>
              <span className="text-muted-foreground">USD / month, billed monthly</span>
            </p>
            <div className="mt-8">
              <SubscribeButton id="plan" />
            </div>
          </div>
          <ul className="space-y-4 bg-accent/40 p-8 md:p-12">
            {["Unlimited personal itineraries", "Day-by-day plans with travel times", "Edits and rebalancing whenever you like", "Cancel anytime", "Test mode: no real payment is taken"].map((f) => (
              <li key={f} className="flex items-start gap-3">
                <Check className="mt-1 h-4 w-4 shrink-0 text-primary" />
                <span>{f}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </Shell>
  );
}
