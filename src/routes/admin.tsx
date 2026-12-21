import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState, useCallback } from "react";
import { toast } from "sonner";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";
import { adminApi, productImages, type AdminProduct, type AdminOrder } from "@/services/adminApi";
import { fetchAllCategories, type ApiCategory } from "@/services/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export const Route = createFileRoute("/admin")({
  head: () => ({ meta: [{ title: "Admin — Khambhati Kites" }, { name: "robots", content: "noindex, nofollow" }] }),
  component: AdminPage,
});

const ORDER_STATUSES = ["pending", "confirmed", "shipped", "delivered", "cancelled"];
const inr = (n: number) => `₹${Number(n).toLocaleString("en-IN")}`;
// image_url is a storage path in the "products" bucket (or already a full URL).
const imgUrl = (path?: string | null) =>
  !path ? "" : path.startsWith("http") ? path : supabase.storage.from("products").getPublicUrl(path).data.publicUrl;
const Thumb = ({ src, size = "h-12 w-12" }: { src?: string | null; size?: string }) =>
  src ? <img src={imgUrl(src)} alt="" className={`${size} rounded-md object-cover border`} /> : <div className={`${size} rounded-md bg-muted`} />;
const errMsg = (e: unknown) => (e instanceof Error ? e.message : "Something went wrong");

// UX gate only — the backend re-checks the admin role on every request.
const isAdmin = (s: Session | null) => s?.user.app_metadata?.role === "admin";

function AdminPage() {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);
  const [tab, setTab] = useState<"products" | "orders">("products");

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => { setSession(data.session); setReady(true); });
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);

  if (!ready) return null;
  if (!session || !isAdmin(session)) return <Login denied={!!session} />;

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b px-4 py-3 flex items-center gap-4">
        <h1 className="font-semibold">Khambhati Kites Admin</h1>
        {(["products", "orders"] as const).map((t) => (
          <Button key={t} size="sm" variant={tab === t ? "default" : "ghost"} onClick={() => setTab(t)} className="capitalize">{t}</Button>
        ))}
        <Button size="sm" variant="outline" className="ml-auto" onClick={() => supabase.auth.signOut()}>Sign out</Button>
      </header>
      <main className="max-w-7xl mx-auto p-4">{tab === "products" ? <Products /> : <Orders />}</main>
    </div>
  );
}

function Login({ denied }: { denied: boolean }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setBusy(false);
    if (error) toast.error(error.message);
  };

  return (
    <div className="min-h-screen grid place-items-center p-4">
      <form onSubmit={submit} className="w-full max-w-sm space-y-4 border rounded-xl p-6">
        <h1 className="text-xl font-semibold">Admin sign in</h1>
        {denied && <p className="text-sm text-destructive">This account is not an admin.</p>}
        <Input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <Input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        <Button className="w-full" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</Button>
        {denied && <Button type="button" variant="outline" className="w-full" onClick={() => supabase.auth.signOut()}>Use another account</Button>}
      </form>
    </div>
  );
}

// ─── Products ─────────────────────────────────────────────────────────────────

type Form = Record<string, string | boolean>;
type Editing = { id: number | null; form: Form; images: string[] };
const EMPTY: Form = {
  title: "", slug: "", description: "", price: "", old_price: "", image_url: "", category_id: "",
  kite_size: "", kite_type: "", manja_cord: "", min_wholesale_qty: "", available: true, bestseller: false, is_combo: false,
};

function Products() {
  const [rows, setRows] = useState<AdminProduct[]>([]);
  const [cats, setCats] = useState<ApiCategory[]>([]);
  const [q, setQ] = useState("");
  const [editing, setEditing] = useState<Editing | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => adminApi.products().then(setRows).catch((e) => toast.error(errMsg(e))), []);
  useEffect(() => { load(); fetchAllCategories().then((r) => r.data && setCats(r.data)); }, [load]);

  const edit = (p?: AdminProduct) =>
    setEditing({
      id: p?.id ?? null,
      images: p ? productImages(p) : [],
      form: p ? Object.fromEntries(Object.keys(EMPTY).map((k) => [k, (p as Record<string, unknown>)[k] ?? (typeof EMPTY[k] === "boolean" ? false : "")])) as Form : { ...EMPTY },
    });

  const set = (k: string, v: string | boolean) => setEditing((s) => s && { ...s, form: { ...s.form, [k]: v } });

  const setImages = (fn: (imgs: string[]) => string[]) => setEditing((s) => s && { ...s, images: fn(s.images) });

  const upload = async (files: FileList | null) => {
    if (!files?.length) return;
    try {
      const paths = await Promise.all([...files].map((f) => adminApi.uploadImage(f)));
      setImages((imgs) => [...imgs, ...paths]);
    } catch (e) { toast.error(errMsg(e)); }
  };

  const save = async () => {
    if (!editing) return;
    setBusy(true);
    try {
      const { form: f, images } = editing;
      if (!images.length) { toast.error("Add at least one image"); setBusy(false); return; }
      const num = (v: string | boolean) => (v === "" ? null : Number(v));
      await adminApi.saveProduct(editing.id, { ...f, images, price: num(f.price), old_price: num(f.old_price), category_id: num(f.category_id), min_wholesale_qty: num(f.min_wholesale_qty) });
      toast.success("Saved");
      setEditing(null);
      load();
    } catch (e) { toast.error(errMsg(e)); } finally { setBusy(false); }
  };

  const remove = async (p: AdminProduct) => {
    if (!confirm(`Delete "${p.title}"? Past orders keep their item details.`)) return;
    try { await adminApi.deleteProduct(p.id); load(); } catch (e) { toast.error(errMsg(e)); }
  };

  const toggle = (p: AdminProduct) => adminApi.saveProduct(p.id, { available: !p.available }).then(load).catch((e) => toast.error(errMsg(e)));

  const shown = rows.filter((p) => p.title.toLowerCase().includes(q.toLowerCase()));
  const f = editing?.form;

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <Input placeholder="Search products…" value={q} onChange={(e) => setQ(e.target.value)} className="max-w-xs" />
        <Button className="ml-auto" onClick={() => edit()}>+ Add product</Button>
      </div>
      <Table>
        <TableHeader><TableRow><TableHead /><TableHead>Title</TableHead><TableHead>Category</TableHead><TableHead>Price</TableHead><TableHead>Visible</TableHead><TableHead /></TableRow></TableHeader>
        <TableBody>
          {shown.map((p) => (
            <TableRow key={p.id}>
              <TableCell><Thumb src={p.image_url} /></TableCell>
              <TableCell>{p.title}</TableCell>
              <TableCell>{p.categories?.name ?? "—"}</TableCell>
              <TableCell>{inr(p.price)}</TableCell>
              <TableCell><input type="checkbox" checked={p.available} onChange={() => toggle(p)} aria-label="Visible in shop" /></TableCell>
              <TableCell className="text-right space-x-2">
                <Button size="sm" variant="outline" onClick={() => edit(p)}>Edit</Button>
                <Button size="sm" variant="destructive" onClick={() => remove(p)}>Delete</Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent className="sm:max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{editing?.id ? "Edit product" : "New product"}</DialogTitle></DialogHeader>
          {f && (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {([["title", "Title *"], ["slug", "Slug (auto if empty)"], ["price", "Price *"], ["old_price", "Old price"],
                ["kite_size", "Kite size"], ["kite_type", "Kite type"], ["manja_cord", "Manja cord"], ["min_wholesale_qty", "Min wholesale qty"]] as const).map(([k, label]) => (
                <div key={k} className={k === "title" ? "col-span-full" : ""}>
                  <Label>{label}</Label>
                  <Input value={String(f[k])} onChange={(e) => set(k, e.target.value)} />
                </div>
              ))}
              <div className="col-span-full"><Label>Description</Label><Textarea value={String(f.description)} onChange={(e) => set("description", e.target.value)} /></div>
              <div className="col-span-full">
                <Label>Category</Label>
                <select className="w-full border rounded-md h-9 px-2 bg-background" value={String(f.category_id)} onChange={(e) => set("category_id", e.target.value)}>
                  <option value="">— none —</option>
                  {cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div className="col-span-full">
                <Label>Images * (first one is the main image)</Label>
                <div className="flex flex-wrap gap-2 my-2">
                  {editing!.images.map((img, i) => (
                    <div key={img} className="relative">
                      <Thumb src={img} size="h-24 w-24" />
                      {i === 0 && <span className="absolute top-1 left-1 text-[10px] bg-primary text-primary-foreground rounded px-1">Main</span>}
                      <div className="flex gap-1 mt-1 text-xs">
                        {i > 0 && <button type="button" className="underline" onClick={() => setImages((a) => [img, ...a.filter((x) => x !== img)])}>Make main</button>}
                        <button type="button" className="underline text-destructive" onClick={() => setImages((a) => a.filter((x) => x !== img))}>Remove</button>
                      </div>
                    </div>
                  ))}
                </div>
                <Input type="file" multiple accept="image/jpeg,image/png,image/webp" onChange={(e) => { upload(e.target.files); e.target.value = ""; }} />
              </div>
              {(["available", "bestseller", "is_combo"] as const).map((k) => (
                <label key={k} className="flex items-center gap-2 text-sm capitalize">
                  <input type="checkbox" checked={!!f[k]} onChange={(e) => set(k, e.target.checked)} />{k.replace("_", " ")}
                </label>
              ))}
              <Button className="col-span-full" disabled={busy} onClick={save}>{busy ? "Saving…" : "Save"}</Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ─── Orders ───────────────────────────────────────────────────────────────────

function Orders() {
  const [rows, setRows] = useState<AdminOrder[]>([]);
  const [status, setStatus] = useState("");
  const [open, setOpen] = useState<AdminOrder | null>(null);

  const load = useCallback(() => adminApi.orders(status).then(setRows).catch((e) => toast.error(errMsg(e))), [status]);
  useEffect(() => { load(); }, [load]);

  const change = async (o: AdminOrder, s: string) => {
    try { await adminApi.setOrderStatus(o.id, s); setOpen(null); load(); } catch (e) { toast.error(errMsg(e)); }
  };

  return (
    <div className="space-y-4">
      <select className="border rounded-md h-9 px-2 bg-background" value={status} onChange={(e) => setStatus(e.target.value)}>
        <option value="">All statuses</option>
        {["payment_pending", ...ORDER_STATUSES, "payment_failed", "payment_cancelled"].map((s) => <option key={s}>{s}</option>)}
      </select>
      <Table>
        <TableHeader><TableRow><TableHead>#</TableHead><TableHead>Date</TableHead><TableHead>Customer</TableHead><TableHead>Total</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
        <TableBody>
          {rows.map((o) => (
            <TableRow key={o.id} className="cursor-pointer" onClick={() => setOpen(o)}>
              <TableCell>{o.id}</TableCell>
              <TableCell>{new Date(o.created_at).toLocaleString("en-IN")}</TableCell>
              <TableCell>{o.first_name} {o.last_name}</TableCell>
              <TableCell>{inr(o.total)}</TableCell>
              <TableCell>{o.status}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <Dialog open={!!open} onOpenChange={(o) => !o && setOpen(null)}>
        <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>Order #{open?.id}</DialogTitle></DialogHeader>
          {open && (
            <div className="space-y-3 text-sm">
              <p><b>{open.first_name} {open.last_name}</b><br />{open.email} · {open.phone}<br />{open.address}, {open.city}, {open.state} {open.pin}</p>
              {open.notes && <p>Notes: {open.notes}</p>}
              <ul className="border rounded-md divide-y">
                {open.order_items.map((i) => <li key={i.id} className="p-2 flex justify-between"><span>{i.title}{i.size ? ` (${i.size})` : ""} × {i.qty}</span><span>{inr(i.price * i.qty)}</span></li>)}
              </ul>
              <p>Subtotal {inr(open.subtotal)} · Shipping {inr(open.shipping)} · <b>Total {inr(open.total)}</b> · {open.payment_method}</p>
              <div className="flex flex-wrap gap-2">
                {ORDER_STATUSES.map((s) => <Button key={s} size="sm" variant={open.status === s ? "default" : "outline"} onClick={() => change(open, s)}>{s}</Button>)}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
