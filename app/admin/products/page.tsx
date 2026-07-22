import { redirect } from "next/navigation";

import { adminGetTaxonomy, adminListProducts } from "@/app/actions/admin";
import { ProductsClient } from "./ProductsClient";

export default async function AdminProducts() {
  try {
    const [products, taxonomy] = await Promise.all([adminListProducts(), adminGetTaxonomy()]);
    return <ProductsClient initialProducts={products} taxonomy={taxonomy} />;
  } catch {
    redirect("/admin/login");
  }
}
