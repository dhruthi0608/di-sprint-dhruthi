import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Home, LayoutDashboard, Truck, type LucideIcon } from "lucide-react";

import { BrandLogo } from "@/components/dairy/brand";
import { PRICE_PER_LITRE, formatINR } from "@/lib/dairy/billing";
import { formatFullDate } from "@/lib/dairy/dates";
import { buildTodayRun } from "@/lib/dairy/selectors";
import { useDairy } from "@/lib/dairy/store";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/")({
  head: () =>
    pageHead(
      "Choose your portal",
      "DairyFlow keeps a neighbourhood dairy's subscriptions, morning deliveries, pauses and monthly bills in one place.",
    ),
  component: RoleSelection,
});

const PORTALS: {
  to: "/owner" | "/customer" | "/delivery";
  title: string;
  who: string;
  description: string;
  points: string[];
  icon: LucideIcon;
  tone: string;
}[] = [
  {
    to: "/owner",
    title: "Owner",
    who: "Run the business",
    description: "See every household, today's run, pauses and the month's billing at a glance.",
    points: ["Households & subscriptions", "Delivery tracking", "Invoices & analytics"],
    icon: LayoutDashboard,
    tone: "bg-primary-soft text-primary-strong",
  },
  {
    to: "/customer",
    title: "Customer",
    who: "Manage my milk",
    description: "Check your running bill, pause delivery while you're away and review past deliveries.",
    points: ["Pause & resume delivery", "Running monthly bill", "Delivery history"],
    icon: Home,
    tone: "bg-success-soft text-success-strong",
  },
  {
    to: "/delivery",
    title: "Delivery staff",
    who: "Do the morning run",
    description: "Work through today's stops on your phone and mark each one as you go.",
    points: ["Today's household list", "Mark delivered or missed", "Live progress & litres"],
    icon: Truck,
    tone: "bg-warning-soft text-warning-strong",
  },
];

function RoleSelection() {
  const store = useDairy();
  const run = buildTodayRun(store);

  return (
    <div className="min-h-screen bg-wash">
      <header className="mx-auto flex h-20 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <BrandLogo subtitle="Smart Dairy Subscription Management" />
        <p className="hidden text-sm font-medium text-muted-foreground sm:block">{formatFullDate(store.today)}</p>
      </header>

      <main className="mx-auto w-full max-w-6xl px-4 pb-16 pt-8 sm:px-6 sm:pt-14">
        <div className="max-w-2xl">
          <p className="inline-flex items-center gap-2 rounded-full border bg-background px-3 py-1 text-xs font-semibold text-primary-strong shadow-card">
            <span className="size-1.5 rounded-full bg-success" aria-hidden />
            Fresh milk, every morning · Mysuru
          </p>
          <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl">
            Who's signing in today?
          </h1>
          <p className="mt-4 text-lg text-muted-foreground">
            One system for subscriptions, doorstep deliveries, pauses and fair monthly bills. Pick your portal to
            continue.
          </p>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {PORTALS.map((portal) => (
            <Link
              key={portal.to}
              to={portal.to}
              className="group flex flex-col rounded-3xl border bg-card p-6 shadow-card transition-all hover:-translate-y-1 hover:border-primary/40 hover:shadow-lift focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <span className={`grid size-12 place-items-center rounded-2xl ${portal.tone}`}>
                <portal.icon className="size-6" aria-hidden />
              </span>
              <p className="mt-5 text-sm font-semibold text-muted-foreground">{portal.who}</p>
              <h2 className="text-2xl font-bold tracking-tight text-foreground">{portal.title}</h2>
              <p className="mt-2 text-sm text-muted-foreground">{portal.description}</p>
              <ul className="mt-5 space-y-2 text-sm text-foreground">
                {portal.points.map((point) => (
                  <li key={point} className="flex items-center gap-2">
                    <span className="size-1.5 rounded-full bg-primary" aria-hidden />
                    {point}
                  </li>
                ))}
              </ul>
              <span className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-primary-strong">
                Open {portal.title.toLowerCase()} portal
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
              </span>
            </Link>
          ))}
        </div>

        <dl className="mt-10 grid grid-cols-2 gap-4 rounded-3xl border bg-card p-6 shadow-card sm:grid-cols-4">
          {[
            { label: "Households", value: String(store.households.length) },
            { label: "Delivered today", value: `${run.delivered} of ${run.due}` },
            { label: "Litres on today's run", value: `${run.litresPlanned} L` },
            { label: "Price per litre", value: formatINR(PRICE_PER_LITRE) },
          ].map((item) => (
            <div key={item.label}>
              <dt className="text-sm text-muted-foreground">{item.label}</dt>
              <dd className="mt-1 text-2xl font-bold tabular-nums text-foreground">{item.value}</dd>
            </div>
          ))}
        </dl>
      </main>
    </div>
  );
}
