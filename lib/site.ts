export const site = {
  name: "Deepa Traders",
  brand: "TUFLIFT",
  tagline: "Wire Rope, Lifting & Material Handling Equipment Since 1985",
  owner: "Raghunandan Navandar (Partner)",
  phone: "+91 79425 61022",
  phoneDigits: "917942561022",
  email: "deepatraders969@gmail.com",
  address: "969, Palnitkar Lane, Bohorpatti, Nashik - 422001, Maharashtra, India",
  description:
    "Deepa Traders (brand TUFLIFT) is a Nashik-based wholesale trader and importer of wire rope, lifting hooks, hoists, cranes, shackles, clamps, slings and material handling equipment for industrial, construction and agricultural use — trusted since 1985.",
};

export function waLink(message?: string) {
  const base = `https://wa.me/${site.phoneDigits}`;
  if (!message) return base;
  return `${base}?text=${encodeURIComponent(message)}`;
}

export function productWaLink(productName: string) {
  return waLink(
    `Hi Deepa Traders, I'm interested in "${productName}". Could you share more details and pricing?`
  );
}

export function buildBulkWaLink(
  items: Array<{ name: string; qty: number; price: number | null; priceUnit: string }>
) {
  const lines = items.map(
    (item, i) =>
      `${i + 1}. ${item.name} — qty ${item.qty}${
        item.price != null ? ` (₹${item.price.toLocaleString("en-IN")}/${item.priceUnit})` : ""
      }`
  );
  return waLink(
    `Hi Deepa Traders, I'd like a quote for:\n${lines.join("\n")}\n\nCould you share pricing and availability?`
  );
}

export function telLink() {
  return `tel:${site.phoneDigits}`;
}
