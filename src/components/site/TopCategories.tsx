import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { fetchHomeCategories } from "@/lib/products";

export function TopCategories() {
  const { data: cats = [], isLoading: loading } = useQuery({
    queryKey: ["homeCategories"],
    queryFn: fetchHomeCategories,
  });

  return (
    <section className="py-10 sm:py-12 bg-white">
      <div className="max-w-7xl mx-auto px-4 lg:px-6">
        <div className="text-center mb-8">
          <h2
            className="text-2xl sm:text-3xl font-bold text-[#16202E]"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Explore Kite & Manja Categories
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Tournament threads, seasoned wooden firkis, and handcrafted Gujarati kites
          </p>
        </div>

        {loading ? (
          <div className="flex flex-wrap justify-center gap-6 sm:gap-8">
            {Array.from({ length: 7 }).map((_, i) => (
              <div key={i} className="flex flex-col items-center gap-2.5 animate-pulse w-24 sm:w-32">
                <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-slate-100" />
                <div className="h-3 w-16 bg-slate-100 rounded" />
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-wrap justify-center gap-6 sm:gap-9">
            {cats.map((c) => (
              <Link
                key={c.slug}
                to="/category/$slug"
                params={{ slug: c.slug }}
                className="group flex flex-col items-center w-24 sm:w-32 text-center"
              >
                <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full overflow-hidden bg-[#F4FBFE] border-2 border-slate-200 group-hover:border-[#2E8CDF] group-hover:shadow-lg transition-all duration-300 p-0.5">
                  <img
                    src={c.img}
                    alt={c.name}
                    loading="lazy"
                    className="w-full h-full object-cover rounded-full group-hover:scale-108 transition-transform duration-300"
                  />
                </div>
                <span className="mt-2.5 text-xs sm:text-sm font-semibold text-[#16202E] group-hover:text-[#2E8CDF] transition-colors leading-tight">
                  {c.name}
                </span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
