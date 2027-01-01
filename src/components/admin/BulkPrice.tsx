import { useState } from "react";
import { toast } from "sonner";
import { hasOptions, isPack, PACK_STEP } from "@/lib/packPrice";
import { kiteSizeLabel } from "@/lib/products";
import { adminApi, type AdminProduct } from "@/services/adminApi";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

const inr = (n: number) => `₹${Number(n).toLocaleString("en-IN")}`;

/** Kites of one size that share a pack size (`moq` null: sold per piece), so one price fits them all. */
function Group({ moq, kites, onSaved }: { moq: number | null; kites: AdminProduct[]; onSaved: () => Promise<unknown> }) {
  const [skipped, setSkipped] = useState<number[]>([]);
  const [price, setPrice] = useState("");
  const [step, setStep] = useState("");
  const [old, setOld] = useState("");
  const [removeOld, setRemoveOld] = useState(false);
  const [busy, setBusy] = useState(false);

  const picked = kites.filter((p) => !skipped.includes(p.id));
  // An empty box keeps each kite's current value.
  const changes: { price?: number; step_price?: number; old_price?: number | null } = {
    ...(price.trim() && { price: Number(price) }),
    ...(step.trim() && { step_price: Number(step) }),
    ...(removeOld ? { old_price: null } : old.trim() ? { old_price: Number(old) } : {}),
  };
  const values = Object.values(changes);
  const ready = picked.length > 0 && values.length > 0 && values.every((v) => v === null || (v > 0 && v < 1e6));

  const line = (label: string, from: number | null | undefined, to: number | null | undefined) => (
    <span className="whitespace-nowrap">
      {label} {from == null ? "—" : inr(from)}
      {to !== undefined && to !== from && <b> → {to === null ? "removed" : inr(to)}</b>}
    </span>
  );

  const save = async () => {
    setBusy(true);
    try {
      const { updated } = await adminApi.savePrices({ ids: picked.map((p) => p.id), moq, ...changes });
      if (updated === picked.length) toast.success(`Updated ${updated} ${updated === 1 ? "kite" : "kites"}`);
      else toast.error(`Only ${updated} of ${picked.length} updated: the others changed meanwhile. Check the list.`);
      setPrice(""); setStep(""); setOld(""); setRemoveOld(false);
      await onSaved();
    } catch (e) { toast.error(e instanceof Error ? e.message : "Something went wrong"); } finally { setBusy(false); }
  };

  const box = (label: string, value: string, set: (v: string) => void, disabled = false) => (
    <Label className="space-y-1 text-xs">
      <span>{label}</span>
      <Input type="number" min="1" inputMode="decimal" placeholder="no change" className="w-32" value={value} disabled={disabled} onChange={(e) => set(e.target.value)} />
    </Label>
  );

  return (
    <fieldset className="space-y-3 rounded-md border p-3">
      <legend className="px-1 text-sm font-semibold">{moq === null ? "Sold per piece" : `Minimum ${moq} kites`}</legend>
      <ul className="space-y-2 text-sm">
        {kites.map((p) => {
          const on = !skipped.includes(p.id);
          const newPrice = on ? changes.price : undefined;
          const newOld = on ? changes.old_price : undefined;
          const shownOld = newOld === undefined ? p.old_price : newOld;
          return (
            <li key={p.id}>
              <label className="flex items-start gap-2">
                <input type="checkbox" className="mt-1" checked={on} onChange={() => setSkipped(on ? [...skipped, p.id] : skipped.filter((id) => id !== p.id))} />
                <span>
                  <span className="font-medium">{p.title}</span>{p.available ? "" : " (hidden)"}
                  <span className="flex flex-wrap gap-x-3 text-muted-foreground">
                    {line("Price", p.price, newPrice)}
                    {moq !== null && line(`Extra ${PACK_STEP}`, p.step_price, on ? changes.step_price : undefined)}
                    {(p.old_price != null || newOld != null) && line("Old", p.old_price, newOld)}
                  </span>
                  {on && values.length > 0 && shownOld != null && shownOld <= (newPrice ?? p.price) && (
                    <span className="block text-destructive">Old price is not above the price: remove it or raise it.</span>
                  )}
                </span>
              </label>
            </li>
          );
        })}
      </ul>
      <div className="flex flex-wrap items-end gap-2">
        {box(moq === null ? "Price per piece (₹)" : `Price for ${moq} kites (₹)`, price, setPrice)}
        {moq !== null && box(`Extra ${PACK_STEP} kites (₹)`, step, setStep)}
        {box("Old price (₹)", old, setOld, removeOld)}
        <label className="flex items-center gap-1 pb-2 text-xs"><input type="checkbox" checked={removeOld} onChange={(e) => setRemoveOld(e.target.checked)} /> Remove old price</label>
        <Button className="ml-auto" disabled={busy || !ready} onClick={save}>{busy ? "Saving…" : `Update ${picked.length} ${picked.length === 1 ? "kite" : "kites"}`}</Button>
      </div>
    </fieldset>
  );
}

export function BulkPrice({ products, onSaved, onClose }: { products: AdminProduct[]; onSaved: () => Promise<unknown>; onClose: () => void }) {
  // Manja is left out: it has its own price table.
  const kites = products.filter((p) => kiteSizeLabel(p.kite_size) && !hasOptions(p));
  const sizes = [...new Set(kites.map((p) => kiteSizeLabel(p.kite_size)!))].sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  const [size, setSize] = useState("");
  const moqOf = (p: AdminProduct) => (isPack(p) ? p.min_wholesale_qty! : null);
  const inSize = kites.filter((p) => kiteSizeLabel(p.kite_size) === size);
  const moqs = [...new Set(inSize.map(moqOf))].sort((a, b) => (a ?? 0) - (b ?? 0));

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader><DialogTitle>Bulk price update</DialogTitle></DialogHeader>
        <Label className="space-y-1">
          <span>Kite size</span>
          <select className="h-9 w-full rounded-md border bg-background px-2 text-sm" value={size} onChange={(e) => setSize(e.target.value)}>
            <option value="">Choose a size…</option>
            {sizes.map((s) => <option key={s}>{s}</option>)}
          </select>
        </Label>
        <p className="text-xs text-muted-foreground">Untick any kite that keeps its price. Old orders keep the price the customer paid.</p>
        {moqs.map((moq) => <Group key={`${size}-${moq}`} moq={moq} kites={inSize.filter((p) => moqOf(p) === moq)} onSaved={onSaved} />)}
      </DialogContent>
    </Dialog>
  );
}
