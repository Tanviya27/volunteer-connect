import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { computeStats, useStore } from "@/lib/store";
import { PageHeader, Panel, fmtDate } from "@/components/vc/ui";

export const Route = createFileRoute("/impact")({
  head: () => ({ meta: [{ title: "Impact & Hours — Volunteer Connect" }, { name: "description", content: "Log volunteer hours and see your total community impact." }, { property: "og:title", content: "Your Volunteer Impact" }, { property: "og:description", content: "Log hours and track impact." }] }),
  component: Impact,
});
const schema = z.object({ title: z.string().trim().min(2, "Activity name is required").max(100), org: z.string().trim().min(2, "Organization is required").max(100), hours: z.number().positive("Hours must be more than 0").max(24, "Max 24 hours per entry"), date: z.string().min(1, "Pick a date") });
function Impact() {
  const { state, actions } = useStore();
  const s = computeStats(state);
  const [f, setF] = useState({ title: "", org: "", hours: "", date: new Date().toISOString().slice(0, 10) });
  const [err, setErr] = useState<string | null>(null);
  const submit = (e: React.FormEvent) => { e.preventDefault(); const r = schema.safeParse({ ...f, hours: Number(f.hours) }); if (!r.success) { setErr(r.error.issues[0]?.message ?? "Invalid"); return; } setErr(null); actions.logHours(r.data.title, r.data.org, r.data.hours, r.data.date); toast.success(`${r.data.hours} hours logged`); setF({ ...f, title: "", org: "", hours: "" }); };
  return (
    <div><PageHeader title="Impact & hours" subtitle={`${s.hours} total hours · impact score ${s.score}`} />
      <div className="grid gap-6 lg:grid-cols-3">
        <Panel><h2 className="mb-3 text-xl font-semibold">Log hours</h2>
          <form onSubmit={submit} className="space-y-3" noValidate>
            {(["title", "org"] as const).map((k) => <div key={k} className="space-y-1"><Label htmlFor={k}>{k === "title" ? "Activity" : "Organization"}</Label><Input id={k} value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} /></div>)}
            <div className="space-y-1"><Label htmlFor="hours">Hours</Label><Input id="hours" type="number" step="0.5" value={f.hours} onChange={(e) => setF({ ...f, hours: e.target.value })} /></div>
            <div className="space-y-1"><Label htmlFor="date">Date</Label><Input id="date" type="date" value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} /></div>
            {err && <p role="alert" className="text-sm text-destructive">{err}</p>}
            <Button type="submit" className="w-full">Save hours</Button>
          </form></Panel>
        <Panel className="lg:col-span-2"><h2 className="mb-3 text-xl font-semibold">Volunteer history</h2>
          <ul className="divide-y">{state.history.map((h) => <li key={h.id} className="flex justify-between py-2.5 text-sm"><span><span className="font-semibold">{h.title}</span><span className="block text-muted-foreground">{h.org} · {fmtDate(h.date)}</span></span><span className="font-display text-lg font-semibold text-primary">{h.hours}h</span></li>)}</ul></Panel>
      </div></div>
  );
}
