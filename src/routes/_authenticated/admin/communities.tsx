import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { queryOptions, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Copy, Download, Pencil, Plus, Save, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { AdminNav } from "@/components/admin/AdminGate";
import { COMMUNITY_DESTINATIONS, COMMUNITY_PERMISSIONS, COMMUNITY_PLATFORMS, CommunityInput, canShareCommunity, communityShareLink, communitySource, type CommunityValues, type CommunityRecord } from "@/lib/community-sharing";
import { deleteCommunityShare, listCommunityShares, saveCommunityShare } from "@/lib/community-sharing.functions";

const communityQuery = (userId: string) => queryOptions({ queryKey: ["community-shares", userId], queryFn: () => listCommunityShares() });
export const Route = createFileRoute("/_authenticated/admin/communities")({
  head: () => ({ meta: [
    { title: "Community Sharing Tracker | TheResumeRocket" },
    { name: "description", content: "Private community permissions, tagged share links and recorded feedback." },
    { property: "og:title", content: "Community Sharing Tracker | TheResumeRocket" },
    { property: "og:description", content: "Private community-sharing records for administrators." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex" },
  ] }),
  loader: ({ context }) => context.queryClient.ensureQueryData(communityQuery(context.user.id)),
  component: Communities,
});

const empty: CommunityValues = { name: "", platform: "whatsapp", permission: "not_asked", destination: "checker", visits: null, period_start: null, period_end: null, feedback: "" };

function Communities() {
  const { user } = Route.useRouteContext();
  const { data: records } = useSuspenseQuery(communityQuery(user.id));
  const qc = useQueryClient();
  const save = useServerFn(saveCommunityShare);
  const remove = useServerFn(deleteCommunityShare);
  const [form, setForm] = useState<CommunityValues | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [filter, setFilter] = useState("all");
  const update = (values: Partial<CommunityValues>) => setForm((old) => old ? { ...old, ...values } : old);
  const refresh = () => qc.invalidateQueries({ queryKey: ["community-shares", user.id] });
  const visible = records.filter((r) => filter === "all" || r.permission === filter);
  const startEdit = (r: CommunityRecord) => {
    const { created_at: _created, ...values } = r;
    setForm(values); setError(""); setNotice("");
    window.scrollTo({ top: 0, behavior: "instant" });
  };
  const copy = async (r: CommunityRecord) => {
    if (!canShareCommunity(r.permission)) return;
    try { await navigator.clipboard.writeText(communityShareLink(r.id, r.destination)); setNotice(`Link copied for ${r.name}.`); }
    catch { setError("Could not copy the link. Select the link text instead."); }
  };
  const exportRows = () => {
    const cell = (v: unknown) => `"${String(v ?? "").replace(/^[=+@\-\t\r]/, "'$&").replaceAll('"', '""')}"`;
    const rows = [["Community", "Platform", "Permission", "Source tag", "Link", "Recorded visits", "From", "To", "Feedback"], ...records.map((r) => [r.name, r.platform, r.permission, communitySource(r.id), communityShareLink(r.id, r.destination), r.visits, r.period_start, r.period_end, r.feedback])];
    const url = URL.createObjectURL(new Blob([rows.map((r) => r.map(cell).join(",")).join("\r\n")], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a"); a.href = url; a.download = "community-sharing.csv"; a.click(); URL.revokeObjectURL(url);
  };
  return <div className="min-h-screen bg-background">
    <header className="border-b border-border"><div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-4"><h1 className="text-lg font-semibold">Community sharing</h1><AdminNav /></div></header>
    <main className="mx-auto max-w-6xl px-5 py-8">
      <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-2xl font-semibold">Groups & feedback</h2><p className="mt-1 text-sm text-muted-foreground">Private records · Latest 500 communities · No messages sent</p></div><div className="flex gap-2"><Button variant="outline" onClick={exportRows} disabled={!records.length}><Download className="h-4 w-4" />Export CSV</Button><Button onClick={() => { setForm({ ...empty }); setError(""); setNotice(""); }}><Plus className="h-4 w-4" />Add community</Button></div></div>
      {notice && <p role="status" className="mt-4 text-sm text-success">{notice}</p>}
      {error && <p role="alert" className="mt-4 text-sm text-destructive">{error}</p>}
      {form && <form className="my-6 border-y border-border py-6" onSubmit={async (e) => {
        e.preventDefault(); setError("");
        const parsed = CommunityInput.safeParse(form);
        if (!parsed.success) { setError(parsed.error.issues[0]?.message ?? "Check the community details."); return; }
        setBusy(true);
        try { await save({ data: parsed.data }); await refresh(); setForm(null); setNotice("Community saved."); }
        catch { setError("Could not save this community. Please try again."); }
        finally { setBusy(false); }
      }}>
        <div className="flex items-center justify-between"><h3 className="font-semibold">{form.id ? "Edit community" : "New community"}</h3><Button type="button" variant="ghost" size="icon" aria-label="Close editor" onClick={() => setForm(null)}><X className="h-4 w-4" /></Button></div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="space-y-2"><Label htmlFor="group-name">Community name</Label><Input id="group-name" value={form.name} maxLength={120} required onChange={(e) => update({ name: e.target.value })} /></div>
          <div className="space-y-2"><Label>Platform</Label><Select value={form.platform} onValueChange={(v) => update({ platform: CommunityInput.innerType().shape.platform.parse(v) })}><SelectTrigger aria-label="Platform"><SelectValue /></SelectTrigger><SelectContent>{Object.entries(COMMUNITY_PLATFORMS).map(([key, value]) => <SelectItem key={key} value={key}>{value}</SelectItem>)}</SelectContent></Select></div>
          <div className="space-y-2"><Label>Sharing permission</Label><Select value={form.permission} onValueChange={(v) => update({ permission: CommunityInput.innerType().shape.permission.parse(v) })}><SelectTrigger aria-label="Sharing permission"><SelectValue /></SelectTrigger><SelectContent>{Object.entries(COMMUNITY_PERMISSIONS).map(([key, value]) => <SelectItem key={key} value={key}>{value}</SelectItem>)}</SelectContent></Select></div>
          <div className="space-y-2"><Label>Shared page</Label><Select value={form.destination} onValueChange={(v) => update({ destination: CommunityInput.innerType().shape.destination.parse(v) })}><SelectTrigger aria-label="Shared page"><SelectValue /></SelectTrigger><SelectContent>{Object.entries(COMMUNITY_DESTINATIONS).map(([key, value]) => <SelectItem key={key} value={key}>{value.label}</SelectItem>)}</SelectContent></Select></div>
        </div>
        <fieldset className="mt-6"><legend className="text-sm font-semibold">Visits recorded from Analytics — not automatically synced</legend><div className="mt-3 grid gap-4 sm:grid-cols-3">
          <div className="space-y-2"><Label htmlFor="visits">Recorded visits</Label><Input id="visits" type="number" min={0} max={2147483647} step={1} value={form.visits ?? ""} placeholder="Not recorded" onChange={(e) => update({ visits: e.target.value === "" ? null : Number(e.target.value) })} /></div>
          <div className="space-y-2"><Label htmlFor="period-start">Reporting from</Label><Input id="period-start" type="date" value={form.period_start ?? ""} onChange={(e) => update({ period_start: e.target.value || null })} /></div>
          <div className="space-y-2"><Label htmlFor="period-end">Reporting to</Label><Input id="period-end" type="date" value={form.period_end ?? ""} onChange={(e) => update({ period_end: e.target.value || null })} /></div>
        </div></fieldset>
        <div className="mt-5 space-y-2"><Label htmlFor="feedback">Feedback summary</Label><Textarea id="feedback" rows={4} value={form.feedback} maxLength={3000} onChange={(e) => update({ feedback: e.target.value })} /><p className="text-xs text-muted-foreground">Themes and anonymous counts only; no names, contact details or resume text.</p></div>
        <div className="mt-4 flex gap-2"><Button type="submit" disabled={busy}><Save className="h-4 w-4" />{busy ? "Saving…" : "Save community"}</Button><Button type="button" variant="outline" onClick={() => setForm(null)}>Cancel</Button></div>
      </form>}
      <div className="mt-6 max-w-xs"><Select value={filter} onValueChange={setFilter}><SelectTrigger aria-label="Filter by permission"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">All permissions</SelectItem>{Object.entries(COMMUNITY_PERMISSIONS).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}</SelectContent></Select></div>
      {!visible.length && <p className="py-12 text-center text-muted-foreground">{records.length ? "No communities match this filter." : "No communities added yet."}</p>}
      <div className="mt-4 grid gap-4 md:grid-cols-2">{visible.map((r) => <article key={r.id} className="min-w-0 rounded-lg border border-border bg-card p-5">
        <div className="flex items-start justify-between gap-2"><div className="min-w-0"><h3 className="break-words font-semibold">{r.name}</h3><p className="text-xs text-muted-foreground">{COMMUNITY_PLATFORMS[r.platform]}</p></div><Badge variant={r.permission === "approved" ? "secondary" : "outline"} className="shrink-0">{COMMUNITY_PERMISSIONS[r.permission]}</Badge></div>
        <p className="mt-4 text-sm">{COMMUNITY_DESTINATIONS[r.destination].label}</p>
        <p className="mt-2 break-all font-mono text-xs text-muted-foreground">{communityShareLink(r.id, r.destination)}</p>
        <p className="mt-2 break-all text-xs text-muted-foreground">Source tag: {communitySource(r.id)}</p>
        <div className="mt-4 border-t border-border pt-3"><p className="text-sm"><strong>{r.visits === null ? "Not recorded" : r.visits.toLocaleString()}</strong> · Recorded visits</p>{r.period_start && r.period_end && <p className="text-xs text-muted-foreground">{r.period_start} to {r.period_end}</p>}<p className="mt-2 whitespace-pre-wrap break-words text-sm text-muted-foreground">{r.feedback || "No feedback recorded."}</p></div>
        <div className="mt-4 flex flex-wrap gap-2"><Button variant="outline" size="sm" disabled={!canShareCommunity(r.permission)} onClick={() => copy(r)} title={canShareCommunity(r.permission) ? "Copy tagged link" : "Permission required before sharing"}><Copy className="h-4 w-4" />Copy share link</Button><Button variant="ghost" size="icon" aria-label={`Edit ${r.name}`} title="Edit community" onClick={() => startEdit(r)}><Pencil className="h-4 w-4" /></Button><Button variant="ghost" size="icon" aria-label={`Delete ${r.name}`} title="Delete community" onClick={() => setDeleteId(r.id)}><Trash2 className="h-4 w-4" /></Button></div>
        {deleteId === r.id && <div className="mt-3 flex flex-wrap items-center gap-2"><span className="text-sm">Delete this record?</span><Button variant="destructive" size="sm" disabled={busy} onClick={async () => { setBusy(true); try { await remove({ data: { id: r.id } }); await refresh(); setDeleteId(null); setNotice("Community deleted."); } catch { setError("Could not delete this community."); } finally { setBusy(false); } }}>Delete</Button><Button variant="outline" size="sm" onClick={() => setDeleteId(null)}>Keep</Button></div>}
      </article>)}</div>
    </main>
  </div>;
}