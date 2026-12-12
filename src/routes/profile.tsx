import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { CAUSES, LOCATIONS, SKILLS, type Profile } from "@/lib/data";
import { useStore } from "@/lib/store";
import { Chip, PageHeader, Panel, fmtDate } from "@/components/vc/ui";

export const Route = createFileRoute("/profile")({
  head: () => ({ meta: [{ title: "Profile — Volunteer Connect" }, { name: "description", content: "Edit your volunteer profile, skills and interests." }, { property: "og:title", content: "Volunteer Profile" }, { property: "og:description", content: "Your skills, interests and history." }] }),
  component: ProfilePage,
});
const schema = z.object({ name: z.string().trim().min(2, "Name is required").max(80), email: z.string().trim().email("Enter a valid email"), bio: z.string().max(300, "Bio under 300 characters") });
function ProfilePage() {
  const { state, actions } = useStore();
  const [p, setP] = useState<Profile>(state.profile);
  const [err, setErr] = useState<string | null>(null);
  useEffect(() => setP(state.profile), [state.profile]);
  const tog = <T,>(arr: T[], v: T) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);
  const save = () => { const r = schema.safeParse(p); if (!r.success) { setErr(r.error.issues[0]?.message ?? "Invalid"); return; } setErr(null); actions.updateProfile({ ...p, ...r.data }); toast.success("Profile saved"); };
  return (
    <div><PageHeader title="Your profile" action={<Button onClick={save}>Save changes</Button>} />
      <div className="grid gap-6 lg:grid-cols-3">
        <Panel className="space-y-4 lg:col-span-2">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1"><Label htmlFor="name">Name</Label><Input id="name" value={p.name} onChange={(e) => setP({ ...p, name: e.target.value })} /></div>
            <div className="space-y-1"><Label htmlFor="email">Email</Label><Input id="email" value={p.email} onChange={(e) => setP({ ...p, email: e.target.value })} /></div>
          </div>
          <div className="space-y-1"><Label htmlFor="bio">Bio</Label><Textarea id="bio" value={p.bio} onChange={(e) => setP({ ...p, bio: e.target.value })} /></div>
          <div className="space-y-1"><Label htmlFor="loc">Preferred location</Label>
            <select id="loc" value={p.location} onChange={(e) => setP({ ...p, location: e.target.value })} className="h-9 w-full rounded-md border bg-card px-3 text-sm">{LOCATIONS.map((l) => <option key={l}>{l}</option>)}</select></div>
          <div><p className="mb-2 text-sm font-semibold">Skills</p><div className="flex flex-wrap gap-2">{SKILLS.map((s) => <Chip key={s} active={p.skills.includes(s)} onClick={() => setP({ ...p, skills: tog(p.skills, s) })}>{s}</Chip>)}</div></div>
          <div><p className="mb-2 text-sm font-semibold">Interests</p><div className="flex flex-wrap gap-2">{CAUSES.map((c) => <Chip key={c} active={p.interests.includes(c)} onClick={() => setP({ ...p, interests: tog(p.interests, c) })}>{c}</Chip>)}</div></div>
          {err && <p role="alert" className="text-sm text-destructive">{err}</p>}
        </Panel>
        <Panel><h2 className="mb-3 text-xl font-semibold">Volunteer history</h2>
          <ul className="space-y-2 text-sm">{state.history.map((h) => <li key={h.id}><span className="font-semibold">{h.title}</span> <span className="text-muted-foreground">· {h.hours}h · {fmtDate(h.date)}</span></li>)}</ul></Panel>
      </div></div>
  );
}
