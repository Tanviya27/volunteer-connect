import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Bookmark, BookmarkCheck, Building2, Calendar, CheckCircle2, Clock, Globe, MapPin, Users } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useStore } from "@/lib/store";
import { ApplyDialog } from "@/components/vc/ApplyDialog";
import { CauseBadge, EmptyState, Panel, StatusBadge, fmtDate } from "@/components/vc/ui";
import { seedOpportunities } from "@/lib/data";

export const Route = createFileRoute("/opportunities/$id")({
  head: ({ params }) => {
    const o = seedOpportunities.find((x) => x.id === params.id);
    const title = o ? `${o.title} — Volunteer Connect` : "Opportunity — Volunteer Connect";
    const desc = o ? o.description.slice(0, 150) : "Volunteer opportunity details and application.";
    return { meta: [
      { title }, { name: "description", content: desc },
      { property: "og:title", content: title }, { property: "og:description", content: desc },
      ...(o ? [{ property: "og:image", content: o.image }, { name: "twitter:image", content: o.image }] : []),
    ] };
  },
  component: Detail,
});

function Detail() {
  const { id } = Route.useParams();
  const { state, actions } = useStore();
  const o = state.opportunities.find((x) => x.id === id);
  if (!o) return <EmptyState icon={Building2} title="Opportunity not found" text="It may have been removed by the organizer." action={<Button asChild><Link to="/explore">Back to explore</Link></Button>} />;
  const app = state.applications.find((a) => a.mine && a.oppId === o.id && a.status !== "withdrawn");
  const saved = state.saved.includes(o.id);
  const left = o.capacity - o.filled;
  return (
    <div>
      <Link to="/explore" className="mb-4 inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"><ArrowLeft className="size-4" />Back to explore</Link>
      <div className="overflow-hidden rounded-3xl border bg-card shadow-card">
        <img src={o.image} alt={o.title} className="h-56 w-full object-cover md:h-80" />
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <div>
            <CauseBadge cause={o.cause} />
            <h1 className="mt-3 text-3xl font-semibold md:text-4xl">{o.title}</h1>
            <p className="mt-1 flex items-center gap-1.5 text-muted-foreground"><Building2 className="size-4" />Organized by <span className="font-semibold text-foreground">{o.org}</span></p>
          </div>
          <Panel><h2 className="mb-2 text-xl font-semibold">About this opportunity</h2><p className="leading-relaxed text-muted-foreground">{o.description}</p></Panel>
          <Panel>
            <h2 className="mb-3 text-xl font-semibold">Requirements</h2>
            <ul className="space-y-2">{o.requirements.map((r) => <li key={r} className="flex gap-2 text-sm"><CheckCircle2 className="size-4 shrink-0 text-teal" />{r}</li>)}</ul>
            <h3 className="mb-2 mt-5 text-base font-semibold">Helpful skills</h3>
            <div className="flex flex-wrap gap-2">{o.skills.map((s) => <span key={s} className="rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-secondary-foreground">{s}</span>)}</div>
          </Panel>
        </div>
        <Panel className="h-fit space-y-4 lg:sticky lg:top-6">
          <ul className="space-y-2.5 text-sm">
            <li className="flex items-center gap-2"><Calendar className="size-4 text-primary" />{fmtDate(o.date)}</li>
            <li className="flex items-center gap-2"><Clock className="size-4 text-primary" />{o.time} · {o.commitment}</li>
            <li className="flex items-center gap-2">{o.remote ? <Globe className="size-4 text-primary" /> : <MapPin className="size-4 text-primary" />}{o.location}</li>
            <li className="flex items-center gap-2"><Users className="size-4 text-primary" />{o.filled} / {o.capacity} volunteers</li>
          </ul>
          <Progress value={(o.filled / o.capacity) * 100} aria-label="Capacity filled" />
          <p className={`text-sm font-semibold ${left <= 3 ? "text-coral" : "text-muted-foreground"}`}>{left > 0 ? `${left} spots left` : "This opportunity is full"}</p>
          {app ? (
            <div className="space-y-2 rounded-xl bg-secondary p-3">
              <div className="flex items-center justify-between text-sm"><span className="font-semibold">Your application</span><StatusBadge status={app.status} /></div>
              {(app.status === "pending" || app.status === "approved") && (
                <Button variant="outline" size="sm" className="w-full" onClick={() => { actions.withdraw(app.id); toast("Application withdrawn"); }}>Withdraw</Button>
              )}
            </div>
          ) : (
            <ApplyDialog o={o}><Button size="lg" className="w-full" disabled={left <= 0}>{left > 0 ? "Apply now" : "Full"}</Button></ApplyDialog>
          )}
          <Button variant="outline" className="w-full" onClick={() => { const on = actions.toggleSave(o.id); toast.success(on ? "Saved" : "Removed from saved"); }}>
            {saved ? <BookmarkCheck /> : <Bookmark />}{saved ? "Saved" : "Save for later"}
          </Button>
        </Panel>
      </div>
    </div>
  );
}
