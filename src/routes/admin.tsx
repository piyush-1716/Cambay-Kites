import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState, useCallback } from "react";
import { toast } from "sonner";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";
import { hasOptions, PACK_STEP, perKite, isPack, linePrice, orderProfit, PAYMENT_FEE_RATE, type Variant } from "@/lib/packPrice";
import { kiteSizeLabel } from "@/lib/products";
import { adminApi, productImages, type AdminProduct, type AdminOrder, type AdminReview } from "@/services/adminApi";
import { fetchAllCategories, fetchSettings, type ApiCategory, type ApiSettings } from "@/services/api";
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
  src ? <img src={imgUrl(src)} alt="" loading="lazy" className={`${size} rounded-md object-cover border`} /> : <div className={`${size} rounded-md bg-muted`} />;
/** "20 × ₹449 + 6 × 5 × ₹27 = ₹611" (pack of 20, then 6 steps of 5) for a pack order line, null if it can't be shown truthfully. */
function packBreakdown(i: AdminOrder["order_items"][number]) {
  const p = i.products;
  const kites = i.size?.endsWith(" kites") ? parseInt(i.size, 10) : 0;
  // Uses today's product prices, so show it only while they still add up to what was charged.
  if (!kites || !p || !isPack(p) || linePrice(p, kites) !== i.price) return null;
  const moq = p.min_wholesale_qty!;
  const steps = (kites - moq) / PACK_STEP;
  const extra = steps ? ` + ${steps} × ${PACK_STEP} × ${inr(Number(p.step_price))}` : "";
  return `${moq} × ${inr(Number(p.price))}${extra} = ${inr(i.price)}`;
}
const range = (a: number, b: number) => (a === b ? inr(a) : `${inr(a)} to ${inr(b)}`);
const PAID = ["confirmed", "shipped", "delivered"];
const errMsg = (e: unknown) => (e instanceof Error ? e.message : "Something went wrong");

// UX gate only — the backend re-checks the admin role on every request.
const isAdmin = (s: Session | null) => s?.user.app_metadata?.role === "admin";

function AdminPage() {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);
  const [tab, setTab] = useState<"products" | "orders" | "reviews" | "settings">("products");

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
        {(["products", "orders", "reviews", "settings"] as const).map((t) => (
          <Button key={t} size="sm" variant={tab === t ? "default" : "ghost"} onClick={() => setTab(t)} className="capitalize">{t}</Button>
        ))}
        <Button size="sm" variant="outline" className="ml-auto" onClick={() => supabase.auth.signOut()}>Sign out</Button>
      </header>
      <main className="max-w-7xl mx-auto p-4">{tab === "products" ? <Products /> : tab === "orders" ? <Orders /> : tab === "reviews" ? <Reviews /> : <Settings />}</main>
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
type Editing = { id: number | null; form: Form; images: string[]; grid: Grid };

/** Manja price table: a row per length, a column per cord. An empty price means that option isn't sold. */
type Grid = { cords: string[]; rows: Array<{ length: string; prices: string[] }> };
const CORDS = ["6 Cord", "9 Cord", "12 Cord"];
const LENGTHS = ["1000 var (100 gm)", "2500 var (250 gm)", "5000 var (500 gm)"];
const toGrid = (variants: Variant[]): Grid => {
  const cords = [...new Set([...CORDS, ...variants.map((v) => v.cord)])];
  const lengths = [...new Set([...LENGTHS, ...variants.map((v) => v.length)])];
  return { cords, rows: lengths.map((length) => ({ length, prices: cords.map((cord) => String(variants.find((v) => v.length === length && v.cord === cord)?.price ?? "")) })) };
};
const fromGrid = (g: Grid): Variant[] =>
  g.rows.flatMap((r) => g.cords.flatMap((cord, i) => (r.prices[i].trim() ? [{ length: r.length, cord, price: Number(r.prices[i]) }] : [])));
const KITE_FIELDS = ["kite_size", "kite_type", "min_wholesale_qty", "step_price"];
const ONE_PRICE_FIELDS = ["price", "old_price", "manja_cord"]; // unused once the price table is filled
const EMPTY: Form = {
  title: "", slug: "", description: "", price: "", old_price: "", image_url: "", category_id: "",
  kite_size: "", kite_type: "", manja_cord: "", min_wholesale_qty: "", step_price: "", cost_min: "", cost_max: "", available: true, show_on_home: true, bestseller: false, is_combo: false,
};

function ManjaPrices({ grid, onChange }: { grid: Grid; onChange: (g: Grid) => void }) {
  const { cords, rows } = grid;
  const swap = <T,>(a: T[], i: number, v: T) => a.map((x, j) => (j === i ? v : x));
  return (
    <div className="col-span-full space-y-2 rounded-md border p-3">
      <Label>Your selling price for one firki (₹)</Label>
      <p className="text-xs text-muted-foreground">Leave a box empty if you don't sell that option or it is sold out. You can rename the lengths and cords.</p>
      <div className="overflow-x-auto">
        <table className="text-sm">
          <thead>
            <tr>
              <th className="p-1 text-left font-medium">Length</th>
              {cords.map((c, i) => (
                <th key={i} className="p-1"><Input className="min-w-24" aria-label={`Cord ${i + 1} name`} value={c} onChange={(e) => onChange({ ...grid, cords: swap(cords, i, e.target.value) })} /></th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, ri) => (
              <tr key={ri}>
                <td className="p-1"><Input className="min-w-44" aria-label={`Length ${ri + 1} name`} value={r.length} onChange={(e) => onChange({ ...grid, rows: swap(rows, ri, { ...r, length: e.target.value }) })} /></td>
                {r.prices.map((price, i) => (
                  <td key={i} className="p-1"><Input inputMode="decimal" placeholder="—" aria-label={`Price for ${r.length}, ${cords[i]}`} value={price} onChange={(e) => onChange({ ...grid, rows: swap(rows, ri, { ...r, prices: swap(r.prices, i, e.target.value) }) })} /></td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex gap-2">
        <Button type="button" size="sm" variant="outline" onClick={() => onChange({ ...grid, rows: [...rows, { length: "", prices: cords.map(() => "") }] })}>+ Length</Button>
        <Button type="button" size="sm" variant="outline" onClick={() => onChange({ cords: [...cords, ""], rows: rows.map((r) => ({ ...r, prices: [...r.prices, ""] })) })}>+ Cord</Button>
      </div>
    </div>
  );
}

function PerKitePrice({
  price,
  count,
}: {
  price: number | string | null | undefined;
  count: number;
}) {
  if (!Number.isSafeInteger(count) || count <= 0) return null;
  if (price == null || String(price).trim() === "") return null;
  const amount = Number(price);
  if (!Number.isFinite(amount) || amount < 0) return null;

  return (
    <span className="mt-1 block whitespace-nowrap text-xs text-muted-foreground tabular-nums">
      {inr(perKite(amount, count))}/kite
    </span>
  );
}

function Products() {
  const [rows, setRows] = useState<AdminProduct[]>([]);
  const [cats, setCats] = useState<ApiCategory[]>([]);
  const [q, setQ] = useState("");
  const [editing, setEditing] = useState<Editing | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => adminApi.products().then(setRows).catch((e) => toast.error(errMsg(e))), []);
  useEffect(() => { load(); fetchAllCategories().then((r) => r.data && setCats(r.data)); }, [load]);

  // With options, `price` is only the lowest one: leave it empty so clearing the table can't turn it into the price of every firki.
  const edit = (p?: AdminProduct) =>
    setEditing({
      id: p?.id ?? null,
      images: p ? productImages(p) : [],
      grid: toGrid(p?.variants ?? []),
      form: p ? Object.fromEntries(Object.keys(EMPTY).map((k) => [k, ({ ...p, ...p.product_costs, ...(hasOptions(p) && { price: "" }) } as Record<string, unknown>)[k] ?? (typeof EMPTY[k] === "boolean" ? false : "")])) as Form : { ...EMPTY },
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
      const { images } = editing;
      const f = { ...editing.form };
      if (manja) KITE_FIELDS.forEach((k) => (f[k] = ""));
      if (variants.length) ONE_PRICE_FIELDS.forEach((k) => (f[k] = ""));
      else if (String(f.price).trim() === "") { toast.error(manja ? "Fill in at least one price. If everything is sold out, untick Available instead." : "Add a price"); setBusy(false); return; }
      if (!images.length) { toast.error("Add at least one image"); setBusy(false); return; }
      const num = (v: string | boolean) => (v === "" ? null : Number(v));
      await adminApi.saveProduct(editing.id, { ...f, images, price: num(f.price), old_price: num(f.old_price), category_id: num(f.category_id), min_wholesale_qty: num(f.min_wholesale_qty), step_price: num(f.step_price), variants: variants.length ? variants : null });
      toast.success("Saved");
      setEditing(null);
      load();
    } catch (e) { toast.error(errMsg(e)); } finally { setBusy(false); }
  };

  const remove = async (p: AdminProduct) => {
    if (!confirm(`Delete "${p.title}"? Past orders keep their item details.`)) return;
    try { await adminApi.deleteProduct(p.id); load(); } catch (e) { toast.error(errMsg(e)); }
  };

  const toggle = (p: AdminProduct, k: "available" | "show_on_home") => adminApi.saveProduct(p.id, { [k]: !p[k] }).then(load).catch((e) => toast.error(errMsg(e)));

  const shown = rows.filter((p) => p.title.toLowerCase().includes(q.toLowerCase()));
  const f = editing?.form;
  const manja = cats.find((c) => String(c.id) === String(f?.category_id))?.slug === "manja-threads";
  const variants = manja ? fromGrid(editing!.grid) : [];

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <Input placeholder="Search products…" value={q} onChange={(e) => setQ(e.target.value)} className="max-w-xs" />
        <Button className="ml-auto" onClick={() => edit()}>+ Add product</Button>
      </div>
      <Table>
        <TableHeader><TableRow><TableHead>Images</TableHead><TableHead>Title</TableHead><TableHead>Description</TableHead><TableHead>Category</TableHead><TableHead>Kite size</TableHead><TableHead>Min kites</TableHead><TableHead>Price</TableHead><TableHead>Extra 5 kites</TableHead><TableHead>Your cost / kite</TableHead><TableHead>Visible</TableHead><TableHead>Home page</TableHead><TableHead /></TableRow></TableHeader>
        <TableBody>
          {shown.map((p) => (
            <TableRow key={p.id}>
              <TableCell><div className="flex flex-wrap gap-1 w-40">{productImages(p).map((img, i) => <Thumb key={`${i}-${img}`} src={img} />)}</div></TableCell>
              <TableCell>{p.title}</TableCell>
              <TableCell><p className="w-56 line-clamp-3 text-xs text-muted-foreground" title={p.description ?? ""}>{p.description || "—"}</p></TableCell>
              <TableCell>{p.categories?.name ?? "—"}</TableCell>
              <TableCell>{kiteSizeLabel(p.kite_size) ?? "—"}</TableCell>
              <TableCell>{p.min_wholesale_qty ?? "—"}</TableCell>
              <TableCell>
                {hasOptions(p) ? `From ${inr(p.price)} (${p.variants.length} options)` : inr(p.price)}
                <PerKitePrice price={p.price} count={Number(p.min_wholesale_qty)} />
              </TableCell>
              <TableCell>
                {p.step_price != null ? inr(p.step_price) : "—"}
                <PerKitePrice price={p.step_price} count={PACK_STEP} />
              </TableCell>
              <TableCell className="whitespace-nowrap">{p.product_costs ? range(Number(p.product_costs.cost_min), Number(p.product_costs.cost_max)) : "—"}</TableCell>
              <TableCell><input type="checkbox" checked={p.available} onChange={() => toggle(p, "available")} aria-label="Visible in shop" /></TableCell>
              <TableCell><input type="checkbox" checked={!!p.show_on_home} onChange={() => toggle(p, "show_on_home")} aria-label="Show on home page" /></TableCell>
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
              {([["title", "Title *"], ["slug", "Slug (auto if empty)"], ["price", "Price * (kites only, for the min kites)"], ["old_price", "Old price"],
                ["kite_size", "Kite size (inches, number only, e.g. 27)"], ["kite_type", "Kite type"], ["manja_cord", "Manja cord"], ["min_wholesale_qty", "Min kites per design (e.g. 20)"],
                ["step_price", "Price per extra 5 kites"], ["cost_min", "Your cost per kite / piece, low (optional, private)"], ["cost_max", "Your cost per kite / piece, high (optional)"]] as const).filter(([k]) => !manja || !KITE_FIELDS.includes(k)).map(([k, label]) => (
                <div key={k} className={k === "title" ? "col-span-full" : ""}>
                  <Label>{manja && k === "price" ? "Price (only if the table below is empty)" : label}</Label>
                  <Input disabled={variants.length > 0 && ONE_PRICE_FIELDS.includes(k)} value={String(f[k])} onChange={(e) => set(k, e.target.value)} />
                  {k === "price" && (
                    <PerKitePrice price={String(f.price)} count={Number(f.min_wholesale_qty)} />
                  )}
                  {k === "step_price" && (
                    <PerKitePrice price={String(f.step_price)} count={PACK_STEP} />
                  )}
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
              {manja && <ManjaPrices grid={editing!.grid} onChange={(grid) => setEditing((s) => s && { ...s, grid })} />}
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
              {(["available", "show_on_home", "bestseller", "is_combo"] as const).map((k) => (
                <label key={k} className="flex items-center gap-2 text-sm capitalize">
                  <input type="checkbox" checked={!!f[k]} onChange={(e) => set(k, e.target.checked)} />{k.replaceAll("_", " ")}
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

  const saveNote = async (itemId: number, note: string) => {
    try {
      await adminApi.setItemNote(itemId, note);
      const withNote = (o: AdminOrder) => ({ ...o, order_items: o.order_items.map((i) => (i.id === itemId ? { ...i, admin_note: note || null } : i)) });
      setRows((r) => r.map(withNote));
      setOpen((o) => o && withNote(o));
      toast.success("Note saved");
    } catch (e) { toast.error(`Note not saved: ${errMsg(e)}`); }
  };

  const saveCourier = async (id: number, cost: number | null) => {
    try {
      await adminApi.setCourierCost(id, cost);
      const withCost = (o: AdminOrder) => (o.id === id ? { ...o, courier_cost: cost } : o);
      setRows((r) => r.map(withCost));
      setOpen((o) => o && withCost(o));
      toast.success("Courier cost saved");
    } catch (e) { toast.error(`Courier cost not saved: ${errMsg(e)}`); }
  };

  const paid = rows.filter((o) => PAID.includes(o.status));
  const known = paid.flatMap((o) => { const x = orderProfit(o); return x ? [{ ...x, courier: o.courier_cost }] : []; });
  const noCourier = known.filter((x) => x.courier == null).length;
  const profit = open && orderProfit(open);

  return (
    <div className="space-y-4">
      {paid.length > 0 && (
        <p className="text-sm">
          <b>Profit: {known.length ? range(known.reduce((n, x) => n + x.min, 0), known.reduce((n, x) => n + x.max, 0)) : "—"}</b>
          {" "}from {known.length} paid {known.length === 1 ? "order" : "orders"} in this list
          {paid.length > known.length && ` · ${paid.length - known.length} left out (product cost missing)`}
          {noCourier > 0 && ` · ${noCourier} without courier cost`}
        </p>
      )}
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
        <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto" onEscapeKeyDown={() => (document.activeElement as HTMLElement | null)?.blur()}>
          <DialogHeader><DialogTitle>Order #{open?.id}</DialogTitle></DialogHeader>
          {open && (
            <div className="space-y-3 text-sm">
              <p><b>{open.first_name} {open.last_name}</b><br />{[open.phone, open.email].filter(Boolean).join(" · ")}<br />{open.address}, {open.city}, {open.state} {open.pin}</p>
              {open.notes && <p>Notes: {open.notes}</p>}
              <ul className="border rounded-md divide-y">
                {open.order_items.map((i) => {
                  const p = i.products;
                  const size = kiteSizeLabel(p?.kite_size);
                  const breakdown = packBreakdown(i);
                  const name = `${i.title}${i.size ? ` (${i.size})` : ""} × ${i.qty}`;
                  return (
                    <li key={i.id} className="p-2 flex items-center gap-3">
                      <Thumb src={p?.image_url} size="h-14 w-14 shrink-0" />
                      <div className="flex-1">
                        {p ? <a href={`/product/${p.slug}`} target="_blank" rel="noreferrer" className="underline underline-offset-2">{name}</a> : name}
                        {size && <div className="text-muted-foreground">Size: {size}</div>}
                        {i.size?.endsWith(" kites") && (
                          <div className="text-muted-foreground">{[breakdown, `${inr(perKite(i.price, parseInt(i.size, 10)))} per kite`].filter(Boolean).join(" · ")}</div>
                        )}
                        <Input
                          key={i.id}
                          className="mt-1 h-8"
                          maxLength={500}
                          placeholder="Add a note..."
                          aria-label={`Note for ${i.title}`}
                          defaultValue={i.admin_note ?? ""}
                          onBlur={(e) => { const note = e.target.value.trim(); if (note !== (i.admin_note ?? "")) saveNote(i.id, note); }}
                          onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
                        />
                      </div>
                      <span>{inr(i.price * i.qty)}</span>
                    </li>
                  );
                })}
              </ul>
              {/* Pack lines carry their kite count in size ("20 kites"); other lines aren't kites. */}
              <p><b>Total kites: {open.order_items.reduce((n, i) => n + (i.size?.endsWith(" kites") ? parseInt(i.size, 10) * i.qty : 0), 0)}</b></p>
              <p>Subtotal {inr(open.subtotal)} · Shipping {inr(open.shipping)} · <b>Total {inr(open.total)}</b> · {open.payment_method}</p>
              <div className="border rounded-md p-2 space-y-2">
                <Label htmlFor="courier">Courier & packing you paid (₹, optional)</Label>
                <Input
                  id="courier"
                  key={open.id}
                  type="number"
                  min="0"
                  className="h-8 w-40"
                  defaultValue={open.courier_cost ?? ""}
                  onBlur={(e) => { const cost = e.target.value === "" ? null : Number(e.target.value); if (cost !== (open.courier_cost == null ? null : Number(open.courier_cost))) saveCourier(open.id, cost); }}
                  onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
                />
                {profit ? (
                  <p>
                    Kite cost {range(profit.costMin, profit.costMax)} · Payment fee {inr(profit.fee)} ({+(PAYMENT_FEE_RATE * 100).toFixed(2)}%)<br />
                    <b>Profit {range(profit.min, profit.max)}</b>{open.courier_cost == null && " (before courier)"}
                  </p>
                ) : (
                  <p className="text-muted-foreground">To see profit, add your cost for: {open.order_items.filter((i) => i.cost_min == null).map((i) => i.title).join(", ")}</p>
                )}
              </div>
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

// ─── Settings ─────────────────────────────────────────────────────────────────
// Shown live on the shop (header, footer, contact page, cart…); the order total uses the same values.

const SETTINGS_FIELDS: Array<[keyof ApiSettings, string, string]> = [
  ["whatsapp", "WhatsApp number (with country code, digits only)", "919876543210"],
  ["phone", "Phone (10 digits)", "9876543210"],
  ["email", "Email", "name@example.com"],
  ["address", "Address", "Workshop: …, Khambhat, Gujarat"],
  ["delivery_charge", "Delivery & packing charge per order (₹)", "200"],
  ["min_order_kites", "Minimum kites per order (all designs together)", "100"],
];

function Settings() {
  const [form, setForm] = useState<ApiSettings | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetchSettings().then(({ data, error }) => (data ? setForm(data) : toast.error(error ?? "Could not load settings")));
  }, []);

  const save = async () => {
    if (!form) return;
    setBusy(true);
    try {
      setForm(await adminApi.saveSettings({ ...form, delivery_charge: Number(form.delivery_charge), min_order_kites: Number(form.min_order_kites) }));
      toast.success("Saved — visitors see it on their next page load");
    } catch (e) { toast.error(errMsg(e)); } finally { setBusy(false); }
  };

  if (!form) return <p className="text-sm text-muted-foreground">Loading…</p>;
  return (
    <div className="max-w-xl space-y-4">
      {SETTINGS_FIELDS.map(([k, label, placeholder]) => (
        <div key={k}>
          <Label>{label}</Label>
          {k === "address" ? (
            <Textarea value={String(form[k])} placeholder={placeholder} onChange={(e) => setForm({ ...form, [k]: e.target.value })} />
          ) : (
            <Input
              value={String(form[k])}
              placeholder={placeholder}
              inputMode={k === "email" ? "email" : "numeric"}
              onChange={(e) => setForm({ ...form, [k]: e.target.value })}
            />
          )}
        </div>
      ))}
      <Button onClick={save} disabled={busy}>{busy ? "Saving…" : "Save settings"}</Button>
    </div>
  );
}

// ─── Reviews ──────────────────────────────────────────────────────────────────
// Shown as one mixed list on every product page. Date can be set to when the customer actually gave the review.

type ReviewForm = { reviewer_name: string; rating: string; title: string; body: string; date: string; verified: boolean; images: string[] };
const today = () => new Date().toISOString().slice(0, 10);
const EMPTY_REVIEW = (): ReviewForm => ({ reviewer_name: "", rating: "5", title: "", body: "", date: today(), verified: true, images: [] });

function Reviews() {
  const [rows, setRows] = useState<AdminReview[]>([]);
  const [editing, setEditing] = useState<{ id: number | null; form: ReviewForm } | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => adminApi.reviews().then(setRows).catch((e) => toast.error(errMsg(e))), []);
  useEffect(() => { load(); }, [load]);

  const edit = (r?: AdminReview) => setEditing({
    id: r?.id ?? null,
    form: r ? {
      reviewer_name: r.reviewer_name, rating: String(r.rating), title: r.title ?? "", body: r.body ?? "",
      date: r.created_at.slice(0, 10), verified: r.verified,
      images: [...(r.review_images ?? [])].sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0)).map((i) => i.image_url),
    } : EMPTY_REVIEW(),
  });
  const set = <K extends keyof ReviewForm>(k: K, v: ReviewForm[K]) => setEditing((s) => s && { ...s, form: { ...s.form, [k]: v } });

  const upload = async (files: FileList | null) => {
    if (!files?.length || !editing) return;
    if (editing.form.images.length + files.length > 4) { toast.error("Maximum 4 photos"); return; }
    try {
      // Reviews store full public URLs (customer reviews do too), not storage paths.
      const urls = (await Promise.all([...files].map((f) => adminApi.uploadImage(f)))).map(imgUrl);
      setEditing((s) => s && { ...s, form: { ...s.form, images: [...s.form.images, ...urls] } });
    } catch (e) { toast.error(errMsg(e)); }
  };

  const save = async () => {
    if (!editing) return;
    const f = editing.form;
    if (!f.reviewer_name.trim()) { toast.error("Customer name is required"); return; }
    setBusy(true);
    try {
      await adminApi.saveReview(editing.id, {
        reviewerName: f.reviewer_name, rating: Number(f.rating),
        title: f.title, body: f.body, verified: f.verified, createdAt: f.date, imageUrls: f.images,
      });
      toast.success("Saved");
      setEditing(null);
      load();
    } catch (e) { toast.error(errMsg(e)); } finally { setBusy(false); }
  };

  // Move a review up/down; the whole order is saved so positions stay unique.
  const move = async (i: number, dir: -1 | 1) => {
    const next = [...rows];
    [next[i], next[i + dir]] = [next[i + dir], next[i]];
    setRows(next);
    try { await adminApi.reorderReviews(next.map((r) => r.id)); } catch (e) { toast.error(errMsg(e)); load(); }
  };

  const remove = async (r: AdminReview) => {
    if (!confirm(`Delete review by "${r.reviewer_name}"?`)) return;
    try { await adminApi.deleteReview(r.id); load(); } catch (e) { toast.error(errMsg(e)); }
  };

  const f = editing?.form;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <p className="text-sm text-muted-foreground">{rows.length} reviews · shown in this order on the home page and every product page (use ↑ ↓)</p>
        <Button className="ml-auto" onClick={() => edit()}>+ Add review</Button>
      </div>
      <Table>
        <TableHeader><TableRow><TableHead>Order</TableHead><TableHead>Date</TableHead><TableHead>Customer</TableHead><TableHead>Stars</TableHead><TableHead>Review</TableHead><TableHead /></TableRow></TableHeader>
        <TableBody>
          {rows.map((r, i) => (
            <TableRow key={r.id}>
              <TableCell className="whitespace-nowrap">
                <Button size="sm" variant="ghost" disabled={i === 0} onClick={() => move(i, -1)} aria-label="Move up">↑</Button>
                <Button size="sm" variant="ghost" disabled={i === rows.length - 1} onClick={() => move(i, 1)} aria-label="Move down">↓</Button>
              </TableCell>
              <TableCell className="whitespace-nowrap">{new Date(r.created_at).toLocaleDateString("en-IN")}</TableCell>
              <TableCell>{r.reviewer_name}{r.verified && <span className="ml-1 text-xs text-primary">✓</span>}</TableCell>
              <TableCell>{"★".repeat(r.rating)}</TableCell>
              <TableCell className="max-w-xs truncate">{r.title || r.body || "—"}{r.review_images?.length ? ` · ${r.review_images.length} 📷` : ""}</TableCell>
              <TableCell className="text-right space-x-2 whitespace-nowrap">
                <Button size="sm" variant="outline" onClick={() => edit(r)}>Edit</Button>
                <Button size="sm" variant="destructive" onClick={() => remove(r)}>Delete</Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{editing?.id ? "Edit review" : "New review"}</DialogTitle></DialogHeader>
          {f && (
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Customer name *</Label><Input value={f.reviewer_name} onChange={(e) => set("reviewer_name", e.target.value)} /></div>
              <div>
                <Label>Stars *</Label>
                <select className="w-full border rounded-md h-9 px-2 bg-background" value={f.rating} onChange={(e) => set("rating", e.target.value)}>
                  {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{"★".repeat(n)} ({n})</option>)}
                </select>
              </div>
              <div><Label>Review date (admin only)</Label><Input type="date" max={today()} value={f.date} onChange={(e) => set("date", e.target.value)} /></div>
              <label className="flex items-center gap-2 text-sm self-end pb-2">
                <input type="checkbox" checked={f.verified} onChange={(e) => set("verified", e.target.checked)} />Verified buyer
              </label>
              <div className="col-span-full"><Label>Title</Label><Input value={f.title} onChange={(e) => set("title", e.target.value)} /></div>
              <div className="col-span-full"><Label>Review text</Label><Textarea rows={4} value={f.body} onChange={(e) => set("body", e.target.value)} /></div>
              <div className="col-span-full">
                <Label>Photos (max 4)</Label>
                <div className="flex flex-wrap gap-2 my-2">
                  {f.images.map((img) => (
                    <div key={img}>
                      <Thumb src={img} size="h-20 w-20" />
                      <button type="button" className="text-xs underline text-destructive" onClick={() => set("images", f.images.filter((x) => x !== img))}>Remove</button>
                    </div>
                  ))}
                </div>
                {f.images.length < 4 && <Input type="file" multiple accept="image/jpeg,image/png,image/webp" onChange={(e) => { upload(e.target.files); e.target.value = ""; }} />}
              </div>
              <Button className="col-span-full" disabled={busy} onClick={save}>{busy ? "Saving…" : "Save"}</Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
