import fs from "node:fs";
import path from "node:path";

import { PrismaClient } from "../lib/generated/prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";

const adapter = new PrismaBetterSqlite3({
  url: process.env.DATABASE_URL ?? "file:./prisma/dev.db",
});
const prisma = new PrismaClient({ adapter });

type SeedProduct = {
  slug: string;
  name: string;
  image: string;
  price: number | null;
  priceUnit: string;
  description: string;
};

type SeedCategory = {
  name: string;
  slug: string;
  sortOrder: number;
  products: SeedProduct[];
};

async function main() {
  const dataPath = path.join(__dirname, "seed-data.json");
  const { categories } = JSON.parse(fs.readFileSync(dataPath, "utf-8")) as {
    categories: SeedCategory[];
  };

  console.log(`Seeding ${categories.length} categories...`);

  await prisma.productTag.deleteMany();
  await prisma.productImage.deleteMany();
  await prisma.product.deleteMany();
  await prisma.tag.deleteMany();
  await prisma.category.deleteMany();

  let productCount = 0;
  for (const cat of categories) {
    const category = await prisma.category.create({
      data: {
        name: cat.name,
        slug: cat.slug,
        sortOrder: cat.sortOrder,
      },
    });

    for (const [i, p] of cat.products.entries()) {
      await prisma.product.create({
        data: {
          slug: p.slug,
          name: p.name,
          blurb: p.description.split("\n")[0]?.slice(0, 280) ?? "",
          description: p.description,
          categoryId: category.id,
          price: p.price,
          priceUnit: p.priceUnit,
          image: p.image,
          sortOrder: i,
          isActive: true,
          images: p.image ? { create: [{ url: p.image, sortOrder: 0 }] } : undefined,
        },
      });
      productCount++;
    }
  }

  console.log(`Seeded ${categories.length} categories and ${productCount} products.`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
