import { createFileRoute } from "@tanstack/react-router";
import { useStore } from "@/lib/store";
import { EventCard } from "@/components/vc/EventCard";
import { PageHeader } from "@/components/vc/ui";

export const Route = createFileRoute("/events")({
  head: () => ({ meta: [{ title: "Events — Volunteer Connect" }, { name: "description", content: "Register for upcoming community volunteer events." }, { property: "og:title", content: "Volunteer Events" }, { property: "og:description", content: "Upcoming community events." }] }),
  component: Events,
});
function Events() {
  const { state } = useStore();
  const list = [...state.events].sort((a, b) => a.date.localeCompare(b.date));
  return (<div><PageHeader title="Events" subtitle="Show up, meet neighbors, make change together." />
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{list.map((e) => <EventCard key={e.id} e={e} />)}</div></div>);
}
