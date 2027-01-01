/** Admin → Arrange: drag products into the order buyers see them. */
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { DndContext, KeyboardSensor, MouseSensor, TouchSensor, closestCenter, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { SortableContext, arrayMove, rectSortingStrategy, sortableKeyboardCoordinates, useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Button } from "@/components/ui/button";
import { SHELVES } from "@/components/site/FeaturedProducts";
import { cardTitle, type Product } from "@/lib/products";
import { supabase } from "@/lib/supabase";
import { adminApi, type AdminProduct } from "@/services/adminApi";

// Unsaved picks per section. Lives outside the component so switching admin pages keeps them.
let keptDrafts: Record<string, number[]> = {};

const GRID = "grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3";
const imgUrl = (path?: string | null) =>
  !path ? "" : path.startsWith("http") ? path : supabase.storage.from("products").getPublicUrl(path).data.publicUrl;
const errMsg = (e: unknown) => (e instanceof Error ? e.message : "Something went wrong");

function CardBody({ p }: { p: AdminProduct }) {
  const hidden = !p.available ? "Hidden from shop" : p.show_on_home === false ? "Not on home page" : "";
  return (
    <>
      <img src={imgUrl(p.image_url)} alt="" loading="lazy" draggable={false} className={`aspect-square w-full rounded-lg object-cover ${hidden ? "opacity-40" : ""}`} />
      <p className="mt-1 line-clamp-2 text-xs font-medium">{cardTitle(p.title)}</p>
      <p className="text-sm font-bold">₹{Number(p.price).toLocaleString("en-IN")}</p>
      {hidden && <p className="text-xs text-destructive">{hidden}</p>}
    </>
  );
}

function PickCard({ p, place, onRemove }: { p: AdminProduct; place: number; onRemove: () => void }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: p.id });
  return (
    <div
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      aria-label={`${place}. ${p.title}`}
      style={{ transform: CSS.Transform.toString(transform), transition, touchAction: "manipulation" }}
      className={`relative cursor-grab select-none rounded-xl border-2 border-primary bg-card p-2 [-webkit-touch-callout:none] ${isDragging ? "z-10 shadow-xl cursor-grabbing" : ""}`}
    >
      <CardBody p={p} />
      <span className="absolute left-3 top-3 grid h-7 w-7 place-items-center rounded-full bg-primary text-sm font-bold text-primary-foreground">{place}</span>
      <Button
        type="button" size="sm" variant="secondary" className="absolute right-3 top-3 h-8 w-8 p-0" aria-label={`Remove ${p.title} from top picks`}
        onClick={onRemove} onKeyDown={(e) => e.stopPropagation()}
      >✕</Button>
    </div>
  );
}

export function Arrange() {
  const [rows, setRows] = useState<AdminProduct[] | null>(null);
  const [slug, setSlug] = useState(SHELVES[0].slug);
  const [drafts, setDrafts] = useState(keptDrafts);
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => adminApi.products().then(setRows).catch((e) => toast.error(errMsg(e))), []);
  useEffect(() => { load(); }, [load]);

  const dirty = Object.keys(drafts).length > 0;
  useEffect(() => {
    keptDrafts = drafts;
    if (!Object.keys(drafts).length) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [drafts]);

  // A short delay on touch, so a swipe still scrolls the page.
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  if (!rows) return <p className="text-sm text-muted-foreground">Loading…</p>;

  const shelf = SHELVES.find((s) => s.slug === slug)!;
  // Same sections and same order as the shop: numbered first, then newest.
  const items = rows
    .filter((p) => shelf.match({ ...p, categorySlug: p.categories?.slug } as unknown as Product))
    .sort((a, b) => (a.position ?? Infinity) - (b.position ?? Infinity) || b.created_at.localeCompare(a.created_at));
  const saved = items.filter((p) => p.position != null).map((p) => p.id);
  const picks = (drafts[slug] ?? saved).filter((id) => items.some((p) => p.id === id));
  const byId = new Map(items.map((p) => [p.id, p]));
  const others = items.filter((p) => !picks.includes(p.id)).sort((a, b) => b.created_at.localeCompare(a.created_at));

  const drop = (s: string) => setDrafts((d) => { const next = { ...d }; delete next[s]; return next; });
  const setPicks = (ids: number[]) => (ids.join() === saved.join() ? drop(slug) : setDrafts((d) => ({ ...d, [slug]: ids })));
  const onDragEnd = ({ active, over }: DragEndEvent) => {
    if (over && active.id !== over.id) setPicks(arrayMove(picks, picks.indexOf(Number(active.id)), picks.indexOf(Number(over.id))));
  };

  const save = async () => {
    setBusy(true);
    try {
      await adminApi.saveOrder(picks, saved.filter((id) => !picks.includes(id)));
      await load();
      drop(slug);
      toast.success("Order saved. Buyers see it when they next open the page.");
    } catch (e) { toast.error(`Order not saved: ${errMsg(e)}`); } finally { setBusy(false); }
  };

  return (
    <div className="space-y-4 max-sm:pb-20">
      <div className="sticky top-0 z-20 flex flex-wrap items-center gap-2 bg-background py-2">
        <div className="flex flex-wrap gap-2 max-sm:grid max-sm:w-full max-sm:grid-cols-3">
          {SHELVES.map((s) => (
            <Button key={s.slug} size="sm" variant={s.slug === slug ? "default" : "outline"} className="max-sm:h-auto max-sm:min-h-10 max-sm:whitespace-normal max-sm:px-1 max-sm:text-xs" onClick={() => setSlug(s.slug)}>
              {s.title}{drafts[s.slug] ? " •" : ""}
            </Button>
          ))}
        </div>
        {/* On phones Save stays at the bottom, under the thumb. */}
        <div className="ml-auto flex gap-2 max-sm:fixed max-sm:inset-x-0 max-sm:bottom-0 max-sm:z-30 max-sm:border-t max-sm:bg-background max-sm:p-3 max-sm:pb-[max(0.75rem,env(safe-area-inset-bottom))] max-sm:[&>button]:h-11 max-sm:[&>button]:flex-1">
          <Button size="sm" variant="ghost" disabled={!drafts[slug] || busy} onClick={() => drop(slug)}>Undo</Button>
          <Button size="sm" disabled={!drafts[slug] || busy} onClick={save}>{busy ? "Saving…" : "Save order"}</Button>
        </div>
      </div>
      <p className="text-sm text-muted-foreground" role="status">
        {dirty ? "You have changes that are not saved (•)." : "Drag top picks to reorder. On a phone, press and hold, then drag."}
      </p>

      <h2 className="font-semibold">★ Top picks (buyers see these first)</h2>
      {picks.length ? (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
          <SortableContext items={picks} strategy={rectSortingStrategy}>
            <div className={GRID}>
              {picks.map((id, i) => <PickCard key={id} p={byId.get(id)!} place={i + 1} onRemove={() => setPicks(picks.filter((x) => x !== id))} />)}
            </div>
          </SortableContext>
        </DndContext>
      ) : (
        <p className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">No top picks. Tap “★ Add” below. Until then the newest products show first.</p>
      )}

      <h2 className="border-t pt-4 font-semibold">All others (newest first)</h2>
      <div className={GRID}>
        {others.map((p) => (
          <div key={p.id} className="flex flex-col rounded-xl border bg-card p-2">
            <CardBody p={p} />
            <Button size="sm" variant="outline" className="mt-auto" aria-label={`Add ${p.title} to top picks`} onClick={() => setPicks([...picks, p.id])}>★ Add</Button>
          </div>
        ))}
      </div>
    </div>
  );
}
