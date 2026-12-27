import type { ReactNode } from "react";

// Confirmed for this season; other empty categories just say "Coming soon".
const THIS_SEASON = ["manja-threads", "accessories"];

/** Shown wherever a category has no products yet. */
export function ComingSoon({ slug, name, children }: { slug: string; name: string; children?: ReactNode }) {
  return (
    <div className="text-center px-4 py-10 sm:py-14 border border-dashed border-orange-300 bg-orange-50 rounded-2xl">
      <p className="text-5xl mb-4" aria-hidden>🪁</p>
      <h2 lang="gu" className="text-2xl sm:text-4xl font-bold text-[#E8590C]">ટૂંક સમયમાં આવી રહ્યું છે!</h2>
      <p className="mt-2 text-lg font-semibold text-[#2B1B17]">
        {THIS_SEASON.includes(slug) ? "Coming soon this season" : "Coming soon"}
      </p>
      <p className="mt-1 text-sm text-muted-foreground">{name} will be here soon.</p>
      {children}
    </div>
  );
}
