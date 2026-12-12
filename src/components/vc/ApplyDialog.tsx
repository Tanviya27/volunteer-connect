import { useState, type ReactNode } from "react";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import type { Opportunity } from "@/lib/data";
import { useStore } from "@/lib/store";

const schema = z.object({
  message: z.string().trim().max(500, "Keep your note under 500 characters"),
  agree: z.literal(true, { message: "Please confirm you meet the requirements" }),
});

export function ApplyDialog({ o, children }: { o: Opportunity; children: ReactNode }) {
  const { actions } = useStore();
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [agree, setAgree] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    const r = schema.safeParse({ message, agree });
    if (!r.success) { setErr(r.error.issues[0]?.message ?? "Invalid"); return; }
    setBusy(true);
    await new Promise((res) => setTimeout(res, 450));
    const res = await actions.apply(o.id, r.data.message);
    setBusy(false);
    if (!res.ok) { toast.error(res.error ?? "Couldn't apply"); return; }
    toast.success("Application sent!", { description: `${o.org} will review it soon.` });
    setOpen(false); setMessage(""); setAgree(false); setErr(null);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="rounded-2xl">
        <DialogHeader>
          <DialogTitle className="font-display text-xl">Apply: {o.title}</DialogTitle>
          <DialogDescription>{o.org} · {o.commitment}</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <p className="mb-1 text-sm font-semibold">Requirements</p>
            <ul className="list-disc space-y-0.5 pl-5 text-sm text-muted-foreground">{o.requirements.map((r) => <li key={r}>{r}</li>)}</ul>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="msg">Note to organizer (optional)</Label>
            <Textarea id="msg" value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Why are you interested? Any relevant experience?" maxLength={520} />
            <p className="text-right text-xs text-muted-foreground">{message.length}/500</p>
          </div>
          <label className="flex items-start gap-2 text-sm">
            <Checkbox checked={agree} onCheckedChange={(v) => setAgree(v === true)} className="mt-0.5" />
            I meet the requirements and can commit to the schedule.
          </label>
          {err && <p role="alert" className="text-sm font-medium text-destructive">{err}</p>}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
          <Button onClick={submit} disabled={busy}>{busy ? "Sending…" : "Submit application"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
