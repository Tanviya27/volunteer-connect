import { Calendar, Clock, MapPin } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import type { VEvent } from "@/lib/data";
import { useStore } from "@/lib/store";
import { CauseBadge, fmtDate } from "./ui";

export function EventCard({ e, compact }: { e: VEvent; compact?: boolean }) {
  const { state, actions } = useStore();
  const on = state.registeredEvents.includes(e.id);
  const full = e.registered >= e.capacity;
  const toggle = () => {
    const r = actions.toggleEvent(e.id);
    if (r === null) toast.error("This event is full");
    else toast.success(r ? `You're registered for ${e.title}` : "Registration cancelled");
  };
  if (compact) {
    const dt = new Date(e.date + "T12:00:00");
    return (
      <div className="flex items-center gap-3 rounded-xl p-2 hover:bg-muted">
        <div className="grid w-12 shrink-0 place-items-center rounded-xl bg-secondary py-1.5 text-primary">
          <span className="text-[10px] font-bold uppercase">{dt.toLocaleDateString(undefined, { month: "short" })}</span>
          <span className="font-display text-lg font-semibold leading-none">{dt.getDate()}</span>
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold">{e.title}</p>
          <p className="truncate text-xs text-muted-foreground">{e.time} · {e.location}</p>
        </div>
        <Button size="sm" variant={on ? "soft" : "outline"} onClick={toggle} disabled={!on && full}>{on ? "Going" : "Join"}</Button>
      </div>
    );
  }
  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border bg-card shadow-card">
      <div className="relative aspect-[16/9] bg-muted">
        <img src={e.image} alt={e.title} loading="lazy" className="size-full object-cover" />
        <CauseBadge cause={e.cause} className="absolute left-3 top-3 bg-card/95" />
      </div>
      <div className="flex flex-1 flex-col p-4">
        <h3 className="text-lg font-semibold">{e.title}</h3>
        <p className="mt-1 text-sm text-muted-foreground">{e.description}</p>
        <ul className="mt-3 space-y-1 text-sm text-muted-foreground">
          <li className="flex items-center gap-1.5"><Calendar className="size-3.5" />{fmtDate(e.date)}</li>
          <li className="flex items-center gap-1.5"><Clock className="size-3.5" />{e.time}</li>
          <li className="flex items-center gap-1.5"><MapPin className="size-3.5" />{e.location}</li>
        </ul>
        <div className="mt-4 mt-auto space-y-3 pt-3">
          <div>
            <div className="mb-1 flex justify-between text-xs text-muted-foreground"><span>{e.registered} registered</span><span>{e.capacity} capacity</span></div>
            <Progress value={(e.registered / e.capacity) * 100} aria-label="Registration progress" />
          </div>
          <Button className="w-full" variant={on ? "outline" : "default"} onClick={toggle} disabled={!on && full}>
            {on ? "Cancel registration" : full ? "Event full" : "Register"}
          </Button>
        </div>
      </div>
    </article>
  );
}
