import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { ClipboardList } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useStore } from "@/lib/store";
import { Chip, EmptyState, PageHeader, StatusBadge, fmtDate } from "@/components/vc/ui";

export const Route = createFileRoute("/applications")({
  head: () => ({ meta: [{ title: "My Applications — Volunteer Connect" }, { name: "description", content: "Track the status of your volunteer applications." }, { property: "og:title", content: "My Applications" }, { property: "og:description", content: "Track your volunteer applications." }] }),
  component: Apps,
});
const tabs = ["all", "pending", "approved", "completed", "withdrawn"] as const;
function Apps() {
  const { state, actions } = useStore();
  const [tab, setTab] = useState<(typeof tabs)[number]>("all");
  const mine = state.applications.filter((a) => a.mine && (tab === "all" || a.status === tab));
  return (
    <div>
      <PageHeader title="My applications" subtitle="Follow every application from sent to completed." />
      <div className="mb-4 flex flex-wrap gap-2">{tabs.map((t) => <Chip key={t} active={tab === t} onClick={() => setTab(t)}><span className="capitalize">{t}</span></Chip>)}</div>
      {mine.length ? (
        <ul className="space-y-3">{mine.map((a) => { const o = state.opportunities.find((x) => x.id === a.oppId); if (!o) return null; return (
          <li key={a.id} className="flex flex-col gap-3 rounded-2xl border bg-card p-4 shadow-card sm:flex-row sm:items-center">
            <img src={o.image} alt="" className="h-16 w-24 rounded-xl object-cover" />
            <div className="flex-1"><Link to="/opportunities/$id" params={{ id: o.id }} className="font-semibold hover:text-primary">{o.title}</Link><p className="text-sm text-muted-foreground">{o.org} · Applied {fmtDate(a.appliedAt)}</p></div>
            <StatusBadge status={a.status} />
            {(a.status === "pending" || a.status === "approved") && <Button size="sm" variant="outline" onClick={() => { actions.withdraw(a.id); toast("Application withdrawn"); }}>Withdraw</Button>}
          </li>); })}</ul>
      ) : <EmptyState icon={ClipboardList} title="Nothing here yet" text="Applications in this status will appear here." action={<Button asChild><Link to="/explore">Find opportunities</Link></Button>} />}
    </div>
  );
}
