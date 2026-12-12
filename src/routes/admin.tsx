import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { CAUSES, type Opportunity } from "@/lib/data";
import { useStore } from "@/lib/store";
import { PageHeader, Panel, StatusBadge, fmtDate } from "@/components/vc/ui";

export const Route = createFileRoute("/admin")({
  head: () => ({ meta: [{ title: "Organizer Dashboard — Volunteer Connect" }, { name: "description", content: "Create and manage opportunities and review applicants." }, { property: "og:title", content: "Organizer Dashboard" }, { property: "og:description", content: "Manage opportunities and applicants." }] }),
  component: Admin,
});
const schema = z.object({ title: z.string().trim().min(3, "Title is required").max(100), org: z.string().trim().min(2, "Organization is required").max(100), description: z.string().trim().min(10, "Description needs at least 10 characters").max(1000), location: z.string().trim().min(2, "Location is required"), date: z.string().min(1, "Date is required"), capacity: z.number().int().min(1, "Capacity must be at least 1").max(1000) });
const blank = (): Opportunity => ({ id: "", title: "", org: "", cause: "Community", description: "", requirements: ["Friendly attitude"], skills: [], date: "", time: "10:00 AM – 1:00 PM", location: "", remote: false, commitment: "3 hours", hours: 3, capacity: 10, filled: 0, image: "https://images.unsplash.com/photo-1559027615-cd4628902d4a?auto=format&fit=crop&w=900&q=70", featured: false });
function Admin() {
  const { state, actions } = useStore();
  const [edit, setEdit] = useState<Opportunity | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const save = () => { if (!edit) return; const r = schema.safeParse(edit); if (!r.success) { setErr(r.error.issues[0]?.message ?? "Invalid"); return; } const isNew = !edit.id; actions.upsertOpportunity({ ...edit, ...r.data, remote: r.data.location.toLowerCase() === "remote", id: edit.id || Math.random().toString(36).slice(2, 9) }); toast.success(isNew ? "Opportunity created" : "Opportunity updated"); setEdit(null); };
  return (
    <div><PageHeader title="Organizer dashboard" subtitle="Manage opportunities and review applicants." action={<Button onClick={() => { setErr(null); setEdit(blank()); }}><Plus />New opportunity</Button>} />
      <div className="space-y-4">{state.opportunities.map((o) => { const apps = state.applications.filter((a) => a.oppId === o.id && a.status !== "withdrawn"); return (
        <Panel key={o.id}>
          <div className="flex flex-wrap items-center gap-3"><div className="flex-1"><p className="font-semibold">{o.title}</p><p className="text-sm text-muted-foreground">{o.org} · {o.date && fmtDate(o.date)} · {o.filled}/{o.capacity} filled</p></div>
            <Button size="sm" variant="outline" onClick={() => { setErr(null); setEdit(o); }}><Pencil />Edit</Button>
            <Button size="sm" variant="ghost" aria-label={`Delete ${o.title}`} onClick={() => { if (confirm(`Delete "${o.title}"?`)) { actions.deleteOpportunity(o.id); toast("Opportunity deleted"); } }}><Trash2 /></Button></div>
          {apps.length > 0 && <ul className="mt-3 divide-y border-t">{apps.map((a) => <li key={a.id} className="flex flex-wrap items-center gap-2 py-2 text-sm"><span className="flex-1"><span className="font-semibold">{a.applicant}</span> <span className="text-muted-foreground">{a.message && `“${a.message}”`}</span></span><StatusBadge status={a.status} />
            {a.status === "pending" && <><Button size="sm" onClick={() => { actions.setStatus(a.id, "approved"); toast.success("Approved"); }}>Approve</Button><Button size="sm" variant="outline" onClick={() => { actions.setStatus(a.id, "rejected"); toast("Declined"); }}>Decline</Button></>}
            {a.status === "approved" && <Button size="sm" variant="soft" onClick={() => { actions.setStatus(a.id, "completed"); toast.success("Marked completed"); }}>Mark completed</Button>}</li>)}</ul>}
        </Panel>); })}</div>
      <Dialog open={!!edit} onOpenChange={(o) => !o && setEdit(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto rounded-2xl"><DialogHeader><DialogTitle>{edit?.id ? "Edit opportunity" : "New opportunity"}</DialogTitle></DialogHeader>
          {edit && <div className="space-y-3">
            {(["title", "org", "location"] as const).map((k) => <div key={k} className="space-y-1"><Label htmlFor={k} className="capitalize">{k === "org" ? "Organization" : k}</Label><Input id={k} value={edit[k]} onChange={(e) => setEdit({ ...edit, [k]: e.target.value })} /></div>)}
            <div className="space-y-1"><Label htmlFor="desc">Description</Label><Textarea id="desc" value={edit.description} onChange={(e) => setEdit({ ...edit, description: e.target.value })} /></div>
            <div className="grid grid-cols-3 gap-2">
              <div className="space-y-1"><Label htmlFor="cause">Cause</Label><select id="cause" value={edit.cause} onChange={(e) => setEdit({ ...edit, cause: e.target.value as Opportunity["cause"] })} className="h-9 w-full rounded-md border bg-card px-2 text-sm">{CAUSES.map((c) => <option key={c}>{c}</option>)}</select></div>
              <div className="space-y-1"><Label htmlFor="date">Date</Label><Input id="date" type="date" value={edit.date} onChange={(e) => setEdit({ ...edit, date: e.target.value })} /></div>
              <div className="space-y-1"><Label htmlFor="cap">Capacity</Label><Input id="cap" type="number" value={edit.capacity} onChange={(e) => setEdit({ ...edit, capacity: Number(e.target.value) })} /></div>
            </div>
            {err && <p role="alert" className="text-sm text-destructive">{err}</p>}
            <Button className="w-full" onClick={save}>Save</Button>
          </div>}
        </DialogContent>
      </Dialog>
    </div>
  );
}
