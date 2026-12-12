import { Link } from "@tanstack/react-router";
import { Bookmark, BookmarkCheck, Calendar, Clock, MapPin, Users } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import type { Opportunity } from "@/lib/data";
import { useStore } from "@/lib/store";
import { CauseBadge, fmtDate } from "./ui";
import { ApplyDialog } from "./ApplyDialog";

export function OpportunityCard({ o }: { o: Opportunity }) {
  const { state, actions } = useStore();
  const saved = state.saved.includes(o.id);
  const app = state.applications.find((a) => a.mine && a.oppId === o.id && a.status !== "withdrawn");
  const left = o.capacity - o.filled;
  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border bg-card shadow-card transition-shadow hover:shadow-elevated">
      <div className="relative aspect-[16/9] overflow-hidden bg-muted">
        <img src={o.image} alt={o.title} loading="lazy" className="size-full object-cover transition-transform duration-500 group-hover:scale-105" />
        <CauseBadge cause={o.cause} className="absolute left-3 top-3 bg-card/95" />
        <button type="button" aria-label={saved ? "Remove from saved" : "Save opportunity"}
          onClick={() => { const on = actions.toggleSave(o.id); toast.success(on ? "Saved for later" : "Removed from saved"); }}
          className="absolute right-3 top-3 grid size-9 place-items-center rounded-full bg-card/95 text-primary shadow-soft hover:bg-card">
          {saved ? <BookmarkCheck className="size-4" /> : <Bookmark className="size-4" />}
        </button>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <p className="text-xs font-medium text-muted-foreground">{o.org}</p>
        <Link to="/opportunities/$id" params={{ id: o.id }} className="mt-0.5 font-display text-lg font-semibold leading-snug hover:text-primary">{o.title}</Link>
        <ul className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1.5 text-sm text-muted-foreground">
          <li className="flex items-center gap-1.5"><Calendar className="size-3.5" />{fmtDate(o.date)}</li>
          <li className="flex items-center gap-1.5"><MapPin className="size-3.5" />{o.location}</li>
          <li className="flex items-center gap-1.5"><Clock className="size-3.5" />{o.commitment}</li>
          <li className={`flex items-center gap-1.5 ${left <= 3 ? "font-semibold text-coral" : ""}`}><Users className="size-3.5" />{left > 0 ? `${left} spots left` : "Full"}</li>
        </ul>
        <div className="mt-4 flex gap-2 pt-1 mt-auto">
          <Button asChild variant="outline" size="sm" className="flex-1"><Link to="/opportunities/$id" params={{ id: o.id }}>Details</Link></Button>
          {app ? (
            <Button size="sm" variant="soft" className="flex-1" asChild><Link to="/applications">Applied · {app.status}</Link></Button>
          ) : (
            <ApplyDialog o={o}><Button size="sm" className="flex-1" disabled={left <= 0}>{left > 0 ? "Apply" : "Full"}</Button></ApplyDialog>
          )}
        </div>
      </div>
    </article>
  );
}
