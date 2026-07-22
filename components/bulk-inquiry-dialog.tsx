"use client";

import { useState, type FormEvent } from "react";

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "./ui/dialog";
import type { CartItem } from "@/lib/cart";
import { submitBulkInquiry } from "@/app/actions/catalog";
import { waLink } from "@/lib/site";

type Status = "idle" | "sending" | "done" | "error";

const inputClass =
  "w-full rounded-lg border border-hairline bg-white px-3.5 py-3 text-[15px] text-ink outline-none transition focus:border-ultra focus:ring-2 focus:ring-ultra/25";
const labelClass = "mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-soft";

export function BulkInquiryDialog({
  items,
  open,
  onOpenChange,
  onSent,
}: {
  items: CartItem[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSent: () => void;
}) {
  const [status, setStatus] = useState<Status>("idle");

  const handleOpenChange = (next: boolean) => {
    if (!next) setStatus("idle");
    onOpenChange(next);
  };

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setStatus("sending");
    try {
      const res = await submitBulkInquiry({
        name: String(fd.get("name") ?? ""),
        phone: String(fd.get("phone") ?? ""),
        email: String(fd.get("email") ?? ""),
        message: String(fd.get("message") ?? ""),
        items: items.map((i) => ({ name: i.name, qty: i.qty, price: i.price, priceUnit: i.priceUnit })),
      });
      if (res.ok) {
        setStatus("done");
        onSent();
      } else {
        setStatus("error");
      }
    } catch {
      setStatus("error");
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="border-hairline bg-paper text-ink sm:rounded-xl">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl font-extrabold tracking-tight text-ink">
            Request a Callback
          </DialogTitle>
          <DialogDescription className="text-sm text-ink-soft">
            We&apos;ll call you back about the {items.length} item{items.length === 1 ? "" : "s"} in your
            quote cart.
          </DialogDescription>
        </DialogHeader>

        {status === "done" ? (
          <div className="flex flex-col items-start gap-4 py-4">
            <span className="inline-block -rotate-2 rounded-lg border-2 border-dashed border-ultra px-6 py-4 font-display text-2xl font-extrabold uppercase tracking-widest text-ultra">
              Received
            </span>
            <p className="max-w-sm text-[15px] leading-relaxed text-ink-soft">
              Your quote request is on our desk. We reply within a working day, or sooner on WhatsApp.
            </p>
            <button
              type="button"
              onClick={() => handleOpenChange(false)}
              className="rounded-lg border border-hairline px-5 py-2.5 text-sm font-semibold text-ink transition-colors hover:border-ultra hover:text-ultra"
            >
              Close
            </button>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="grid grid-cols-1 gap-4">
            <div>
              <label htmlFor="bulk-name" className={labelClass}>
                Name
              </label>
              <input id="bulk-name" name="name" required minLength={2} className={inputClass} autoComplete="name" />
            </div>
            <div>
              <label htmlFor="bulk-phone" className={labelClass}>
                Phone
              </label>
              <input
                id="bulk-phone"
                name="phone"
                type="tel"
                required
                pattern="[+]?[0-9\s-]{10,15}"
                className={inputClass}
                autoComplete="tel"
              />
            </div>
            <div>
              <label htmlFor="bulk-email" className={labelClass}>
                Email <span className="normal-case tracking-normal">(optional)</span>
              </label>
              <input id="bulk-email" name="email" type="email" className={inputClass} autoComplete="email" />
            </div>
            <div>
              <label htmlFor="bulk-message" className={labelClass}>
                Message <span className="normal-case tracking-normal">(optional)</span>
              </label>
              <textarea
                id="bulk-message"
                name="message"
                rows={3}
                maxLength={500}
                className={inputClass}
                placeholder="Delivery timeline, site location..."
              />
            </div>
            {status === "error" && (
              <p className="text-sm font-medium text-ink">
                That did not go through. Check the details, or message us directly on{" "}
                <a href={waLink()} target="_blank" rel="noreferrer" className="text-ultra underline">
                  WhatsApp
                </a>
                .
              </p>
            )}
            <button
              type="submit"
              disabled={status === "sending"}
              className="mt-1 inline-block -rotate-1 justify-self-start rounded-lg border-2 border-dashed border-ultra px-7 py-3 font-display text-lg font-extrabold uppercase tracking-widest text-ultra transition-transform duration-100 hover:rotate-0 active:scale-95 active:rotate-0 disabled:opacity-60"
            >
              {status === "sending" ? "Sending" : "Request Callback"}
            </button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
