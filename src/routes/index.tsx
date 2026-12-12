import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowRight, CalendarDays, Clock, Search, Sparkles, Target, Activity as ActIcon, Bookmark, ClipboardCheck, UserPen } from "lucide-react";
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CAUSES } from "@/lib/data";
import { computeStats, useStore } from "@/lib/store";
import { OpportunityCard } from "@/components/vc/OpportunityCard";
import { EventCard } from "@/components/vc/EventCard";
import { Chip, Panel, causeIcon, fmtDate } from "@/components/vc/ui";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: "Dashboard — Volunteer Connect" },
    { name: "description", content: "Your volunteer dashboard: hours, upcoming events and featured opportunities near you." },
    { property: "og:title", content: "Volunteer Connect Dashboard" },
    { property: "og:description", content: "Small Actions. Big Change. Track hours and find opportunities." },
  ] }),
  component: Dashboard,
});

const actIcon = { apply: ClipboardCheck, event: CalendarDays, hours: Clock, save: Bookmark, profile: UserPen };

function Dashboard() {
  const { state } = useStore();
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const [cause, setCause] = useState<string | null>(null);
  const stats = computeStats(state);
  const first = state.profile.name.split(" ")[0];
  const featured = state.opportunities.filter((o) => (cause ? o.cause === cause : o.featured)).slice(0, 3);
  const upcoming = [...state.events].sort((a, b) => a.date.localeCompare(b.date)).slice(0, 4);
  const weekTotal = state.weekly.reduce((n, w) => n + w.hours, 0);

  const cards = [
    { label: "Hours volunteered", value: stats.hours, icon: Clock, tone: "bg-primary/10 text-primary" },
    { label: "Opportunities joined", value: stats.joined, icon: Target, tone: "bg-teal/15 text-accent-foreground" },
    { label: "Upcoming events", value: stats.upcoming, icon: CalendarDays, tone: "bg-coral/15 text-coral" },
    { label: "Impact score", value: stats.score, icon: Sparkles, tone: "bg-chart-4/25 text-foreground" },
  ];

  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-hero p-6 text-primary-foreground shadow-elevated md:p-10">
        <div className="relative z-10 max-w-xl">
          <p className="text-sm font-medium opacity-80">{state.user?.mode === "guest" ? "Guest demo · " : ""}{new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}</p>
          <h1 className="mt-2 text-3xl font-semibold md:text-5xl">Welcome back, {first}.</h1>
          <p className="mt-2 opacity-85">Small actions, big change. You've given {stats.hours} hours so far — let's find your next one.</p>
          <form className="mt-5 flex gap-2" onSubmit={(e) => { e.preventDefault(); navigate({ to: "/explore", search: { q: q || undefined, cause: cause ?? undefined } }); }}>
            <label htmlFor="dash-search" className="sr-only">Search opportunities</label>
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input id="dash-search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search tree planting, tutoring…" className="h-11 rounded-full border-0 bg-card pl-10 text-foreground" />
            </div>
            <Button type="submit" variant="coral" size="lg">Search</Button>
          </form>
        </div>
        <div aria-hidden className="absolute -right-16 -top-16 size-72 rounded-full bg-coral/25 blur-3xl" />
        <div aria-hidden className="absolute -bottom-20 right-24 size-60 rounded-full bg-teal/40 blur-3xl" />
      </section>

      <section className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4" aria-label="Your stats">
        {cards.map((c) => (
          <div key={c.label} className="rounded-2xl border bg-card p-4 shadow-card">
            <div className={`mb-3 grid size-10 place-items-center rounded-xl ${c.tone}`}><c.icon className="size-5" /></div>
            <p className="font-display text-3xl font-semibold">{c.value}</p>
            <p className="text-sm text-muted-foreground">{c.label}</p>
          </div>
        ))}
      </section>

      <section>
        <div className="mb-3 flex items-end justify-between">
          <h2 className="text-2xl font-semibold">{cause ? `${cause} opportunities` : "Featured opportunities"}</h2>
          <Link to="/explore" search={{ cause: cause ?? undefined }} className="flex items-center gap-1 text-sm font-semibold text-primary hover:underline">See all <ArrowRight className="size-4" /></Link>
        </div>
        <div className="-mx-4 mb-4 flex gap-2 overflow-x-auto px-4 pb-1" role="group" aria-label="Filter by cause">
          <Chip active={!cause} onClick={() => setCause(null)}>All</Chip>
          {CAUSES.map((c) => { const I = causeIcon[c]; return <Chip key={c} active={cause === c} onClick={() => setCause(cause === c ? null : c)}><I className="size-4" />{c}</Chip>; })}
        </div>
        {featured.length ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{featured.map((o) => <OpportunityCard key={o.id} o={o} />)}</div>
        ) : <p className="rounded-2xl border border-dashed p-8 text-center text-muted-foreground">No {cause} opportunities right now. <Link to="/explore" className="font-semibold text-primary">Browse all</Link></p>}
      </section>

      <div className="grid gap-6 lg:grid-cols-3">
        <Panel className="lg:col-span-2">
          <div className="mb-4 flex items-end justify-between">
            <div><h2 className="text-xl font-semibold">This week's impact</h2><p className="text-sm text-muted-foreground">{weekTotal} hours logged this week</p></div>
            <Button asChild size="sm" variant="soft"><Link to="/impact">Log hours</Link></Button>
          </div>
          <div className="h-56" role="img" aria-label={`Bar chart of hours volunteered per day this week, total ${weekTotal} hours`}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={state.weekly}>
                <XAxis dataKey="day" tickLine={false} axisLine={false} tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} />
                <YAxis tickLine={false} axisLine={false} width={28} tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} />
                <Tooltip cursor={{ fill: "var(--muted)" }} contentStyle={{ borderRadius: 12, border: "1px solid var(--border)", background: "var(--card)" }} />
                <Bar dataKey="hours" fill="var(--chart-2)" radius={[8, 8, 8, 8]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>
        <Panel>
          <div className="mb-2 flex items-end justify-between"><h2 className="text-xl font-semibold">Upcoming events</h2><Link to="/events" className="text-sm font-semibold text-primary hover:underline">All</Link></div>
          <div className="space-y-1">{upcoming.map((e) => <EventCard key={e.id} e={e} compact />)}</div>
        </Panel>
      </div>

      <Panel>
        <h2 className="mb-3 text-xl font-semibold">Recent activity</h2>
        <ul className="divide-y">
          {state.activity.slice(0, 6).map((a) => { const I = actIcon[a.kind] ?? ActIcon; return (
            <li key={a.id} className="flex items-center gap-3 py-2.5">
              <span className="grid size-8 place-items-center rounded-full bg-secondary text-primary"><I className="size-4" /></span>
              <span className="flex-1 text-sm">{a.text}</span>
              <span className="text-xs text-muted-foreground">{fmtDate(a.at)}</span>
            </li>
          ); })}
        </ul>
      </Panel>
    </div>
  );
}
