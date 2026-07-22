import type { CatalogCategory } from "@/lib/catalog";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80";

export function CategoryTiles({ categories }: { categories: CatalogCategory[] }) {
  if (categories.length === 0) return null;

  return (
    <section className="mx-auto max-w-7xl px-5 pt-12 md:px-8 md:pt-16">
      <div className="flex items-end justify-between gap-4">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-ultra">
            Shop by category
          </span>
          <h2 className="mt-1.5 font-display text-2xl font-extrabold tracking-tight text-ink md:text-3xl">
            Find your equipment
          </h2>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
        {categories.map((c) => (
          <a
            key={c.id}
            href={`/?category=${c.slug}#catalog`}
            className="group relative flex aspect-[4/3] flex-col justify-end overflow-hidden rounded-2xl border border-hairline bg-plate shadow-[0_1px_3px_rgba(16,20,43,0.05)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_14px_28px_rgba(21,24,27,0.25)]"
          >
            <div className="absolute inset-0">
              <img
                src={c.image ?? FALLBACK_IMAGE}
                alt=""
                className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.06]"
              />
              <div className="absolute inset-0 bg-linear-to-t from-plate/90 via-plate/20 to-transparent" />
            </div>

            <div className="relative flex flex-col items-start gap-2 p-4 md:p-5">
              <span className="font-display text-lg font-bold tracking-tight text-paper md:text-xl">
                {c.name}
              </span>
              <span className="inline-flex items-center gap-1 text-[13px] font-semibold text-paper/80 transition-colors group-hover:text-gold">
                Shop now
                <svg viewBox="0 0 16 16" fill="none" className="h-3.5 w-3.5 shrink-0 transition-transform group-hover:translate-x-0.5" aria-hidden="true">
                  <path d="M2 8h11M9 3.5 13.5 8 9 12.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                </svg>
              </span>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}
