"use client";

import { useEffect, useMemo, useState } from "react";

import { ProductCard } from "./product-card";
import { ProductDetailDialog } from "./product-detail-dialog";
import { SendInquiryDialog } from "./send-inquiry-dialog";
import type { CatalogData, CatalogProduct } from "@/lib/catalog";

const pillClass = (active: boolean) =>
  `rounded-lg border px-4 py-2 text-sm font-medium transition-colors active:scale-[0.98] ${
    active
      ? "border-ultra bg-ultra text-paper"
      : "border-hairline bg-white text-ink-soft hover:border-ultra hover:text-ultra"
  }`;

export function CatalogPage({ initialData }: { initialData: CatalogData }) {
  const data = initialData;
  const [query, setQuery] = useState("");
  const [categoryId, setCategoryId] = useState<number | null>(null);
  const [inquiryProduct, setInquiryProduct] = useState<CatalogProduct | null>(null);
  const [inquiryOpen, setInquiryOpen] = useState(false);
  const [detailProduct, setDetailProduct] = useState<CatalogProduct | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return data.products.filter((p) => {
      if (categoryId !== null && p.categoryId !== categoryId) return false;
      if (!q) return true;
      const haystack = `${p.name} ${p.blurb} ${p.categoryName} ${p.tags.join(" ")}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [data.products, query, categoryId]);

  const openInquiry = (product: CatalogProduct) => {
    setInquiryProduct(product);
    setInquiryOpen(true);
  };

  const openDetail = (product: CatalogProduct) => {
    setDetailProduct(product);
    setDetailOpen(true);
    const url = new URL(window.location.href);
    url.searchParams.set("product", product.slug);
    window.history.replaceState(null, "", url);
  };

  const closeDetail = (open: boolean) => {
    setDetailOpen(open);
    if (!open) {
      const url = new URL(window.location.href);
      url.searchParams.delete("product");
      window.history.replaceState(null, "", url);
    }
  };

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const categorySlug = params.get("category");
    if (categorySlug) {
      const category = data.categories.find((c) => c.slug === categorySlug);
      if (category) setCategoryId(category.id);
    }
    const productSlug = params.get("product");
    if (productSlug) {
      const product = data.products.find((p) => p.slug === productSlug);
      if (product) {
        setDetailProduct(product);
        setDetailOpen(true);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <section id="catalog" className="mx-auto max-w-7xl px-5 pb-12 pt-12 md:px-8 md:pb-16 md:pt-16">
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative w-full shrink-0 md:mr-2 md:w-80 lg:w-96">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-soft"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="1.8" />
            <path d="m16.5 16.5 4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search wire rope, hoists, shackles..."
            aria-label="Search products"
            className="w-full rounded-xl border border-hairline bg-white py-3.5 pl-12 pr-4 text-[15px] text-ink shadow-[0_1px_3px_rgba(16,20,43,0.05)] outline-none transition focus:border-ultra focus:ring-2 focus:ring-ultra/25"
          />
        </div>

        <button
          onClick={() => setCategoryId(null)}
          aria-pressed={categoryId === null}
          className={pillClass(categoryId === null)}
        >
          All
        </button>
        {data.categories.map((c) => (
          <button
            key={c.id}
            onClick={() => setCategoryId(c.id)}
            aria-pressed={categoryId === c.id}
            className={pillClass(categoryId === c.id)}
          >
            {c.name}
          </button>
        ))}
      </div>

      {visible.length > 0 ? (
        <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-5 md:mt-10 md:gap-6 lg:grid-cols-3 xl:grid-cols-4">
          {visible.map((p) => (
            <ProductCard key={p.id} product={p} onInquire={openInquiry} onSelect={openDetail} />
          ))}
        </div>
      ) : (
        <div className="mt-12 rounded-xl border border-dashed border-hairline bg-white px-6 py-16 text-center">
          <p className="font-display text-xl font-bold tracking-tight text-ink">
            Nothing matches that
          </p>
          <p className="mx-auto mt-2 max-w-[40ch] text-sm leading-relaxed text-ink-soft">
            Try a different word, or clear the filters. If you need something
            specific, message us on WhatsApp — we&apos;ll help you find it.
          </p>
          <button
            onClick={() => {
              setQuery("");
              setCategoryId(null);
            }}
            className="mt-5 rounded-lg border border-hairline px-5 py-2.5 text-sm font-semibold text-ink transition-colors hover:border-ultra hover:text-ultra"
          >
            Clear search &amp; filters
          </button>
        </div>
      )}

      <ProductDetailDialog
        product={detailProduct}
        open={detailOpen}
        onOpenChange={closeDetail}
        onInquire={(p) => {
          closeDetail(false);
          openInquiry(p);
        }}
      />

      <SendInquiryDialog product={inquiryProduct} open={inquiryOpen} onOpenChange={setInquiryOpen} />
    </section>
  );
}
