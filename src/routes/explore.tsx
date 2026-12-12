import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { Search, SearchX, SlidersHorizontal } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { CAUSES, LOCATIONS, SKILLS } from "@/lib/data";
import { useStore } from "@/lib/store";
import { OpportunityCard } from "@/components/vc/OpportunityCard";
import { Chip, EmptyState, PageHeader } from "@/components/vc/ui";

export const Route = createFileRoute("/explore")({
  validateSearch: (s: Record<string, unknown>): { q?: string | undefined; cause?: string | undefined } => ({
    q: typeof s["q"] === "string" ? s["q"] : undefined,
    cause: typeof s["cause"] === "string" ? s["cause"] : undefined,
  }),
  head: () => ({ meta: [
    { title: "Explore Opportunities — Volunteer Connect" },
    { name: "description", content: "Search volunteer opportunities by cause, location, date, skills and remote options." },
    { property: "og:title", content: "Explore Volunteer Opportunities" },
    { property: "og:description", content: "Find a cause you care about and apply in minutes." },
  ] }),
  component: Explore,
});

function Explore() {
  const { state, ready } = useStore();
  const search = Route.useSearch();
  const [q, setQ] = useState(search.q ?? "");
  const [cause, setCause] = useState<string | null>(search.cause ?? null);
  const [loc, setLoc] = useState("all");
  const [skill, setSkill] = useState("all");
  const [mode, setMode] = useState<"all" | "remote" | "in-person">("all");
  const [from, setFrom] = useState("");
  const [savedOnly, setSavedOnly] = useState(false);
  useEffect(() => { setQ(search.q ?? ""); setCause(search.cause ?? null); }, [search.q, search.cause]);

  const list = useMemo(() => state.opportunities.filter((o) => {
    const t = q.trim().toLowerCase();
    if (t && !`${o.title} ${o.org} ${o.description}`.toLowerCase().includes(t)) return false;
    if (cause && o.cause !== cause) return false;
    if (loc !== "all" && o.location !== loc) return false;
    if (skill !== "all" && !o.skills.includes(skill)) return false;
    if (mode === "remote" && !o.remote) return false;
    if (mode === "in-person" && o.remote) return false;
    if (from && o.date < from) return false;
    if (savedOnly && !state.saved.includes(o.id)) return false;
    return true;
  }).sort((a, b) => a.date.localeCompare(b.date)), [state.opportunities, state.saved, q, cause, loc, skill, mode, from, savedOnly]);

  const reset = () => { setQ(""); setCause(null); setLoc("all"); setSkill("all"); setMode("all"); setFrom(""); setSavedOnly(false); };

  return (
    <div>
      <PageHeader title="Explore opportunities" subtitle={`${list.length} ways to make a difference`} />
      <div className="mb-6 space-y-3 rounded-2xl border bg-card p-4 shadow-card">
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input aria-label="Search opportunities" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by title, organization or keyword" className="h-11 rounded-full pl-10" />
        </div>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          <Select value={loc} onValueChange={setLoc}><SelectTrigger aria-label="Location" className="rounded-full"><SelectValue /></SelectTrigger>
            <SelectContent><SelectItem value="all">All locations</SelectItem>{LOCATIONS.map((l) => <SelectItem key={l} value={l}>{l}</SelectItem>)}</SelectContent></Select>
          <Select value={skill} onValueChange={setSkill}><SelectTrigger aria-label="Skill" className="rounded-full"><SelectValue /></SelectTrigger>
            <SelectContent><SelectItem value="all">Any skill</SelectItem>{SKILLS.map((l) => <SelectItem key={l} value={l}>{l}</SelectItem>)}</SelectContent></Select>
          <Select value={mode} onValueChange={(v) => setMode(v as typeof mode)}><SelectTrigger aria-label="Remote or in person" className="rounded-full"><SelectValue /></SelectTrigger>
            <SelectContent><SelectItem value="all">Remote & in-person</SelectItem><SelectItem value="remote">Remote only</SelectItem><SelectItem value="in-person">In-person only</SelectItem></SelectContent></Select>
          <Input type="date" aria-label="On or after date" value={from} onChange={(e) => setFrom(e.target.value)} className="rounded-full" />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Chip active={!cause} onClick={() => setCause(null)}>All causes</Chip>
          {CAUSES.map((c) => <Chip key={c} active={cause === c} onClick={() => setCause(cause === c ? null : c)}>{c}</Chip>)}
          <Chip active={savedOnly} onClick={() => setSavedOnly(!savedOnly)}>★ Saved</Chip>
          <Button variant="ghost" size="sm" onClick={reset} className="ml-auto"><SlidersHorizontal />Reset filters</Button>
        </div>
      </div>
      {!ready ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-80 rounded-2xl" />)}</div>
      ) : list.length ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{list.map((o) => <OpportunityCard key={o.id} o={o} />)}</div>
      ) : (
        <EmptyState icon={SearchX} title="No matches yet" text="Try removing a filter or searching a broader keyword." action={<Button onClick={reset}>Clear filters</Button>} />
      )}
    </div>
  );
}
