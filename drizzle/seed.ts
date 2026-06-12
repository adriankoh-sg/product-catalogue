import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as dotenv from "dotenv";
import { products, productOptions, productOptionValues } from "./schema";

dotenv.config();

const pool = new Pool({ connectionString: process.env.DATABASE_URL! });
const db = drizzle(pool);

async function seed() {
  console.log("Seeding database...");

  const sampleProducts = [
    {
      name: "Classic White T-Shirt",
      description: "A timeless wardrobe staple made from 100% organic cotton.",
      sku: "TSHIRT-WHT-001",
      category: "Apparel",
      costPrice: "8.50",
      retailPrice: "29.99",
      stock: 150,
      status: "active" as const,
      options: [
        { name: "Size", values: ["XS", "S", "M", "L", "XL"] },
        { name: "Color", values: ["White", "Black", "Grey"] },
      ],
    },
    {
      name: "Slim Fit Chinos",
      description: "Versatile slim fit chinos perfect for casual or smart-casual occasions.",
      sku: "CHINO-BLK-001",
      category: "Apparel",
      costPrice: "22.00",
      retailPrice: "79.99",
      stock: 80,
      status: "active" as const,
      options: [
        { name: "Waist", values: ["28", "30", "32", "34", "36"] },
        { name: "Length", values: ["30", "32", "34"] },
      ],
    },
    {
      name: "Wireless Noise-Cancelling Headphones",
      description: "Premium over-ear headphones with 30-hour battery life.",
      sku: "AUDIO-HP-002",
      category: "Electronics",
      costPrice: "45.00",
      retailPrice: "149.99",
      stock: 40,
      status: "active" as const,
      options: [
        { name: "Color", values: ["Midnight Black", "Pearl White"] },
      ],
    },
    {
      name: "Leather Wallet",
      description: "Full-grain leather bifold wallet with RFID blocking.",
      sku: "ACC-WALLET-001",
      category: "Accessories",
      costPrice: "12.00",
      retailPrice: "49.99",
      stock: 5,
      status: "active" as const,
      options: [
        { name: "Color", values: ["Brown", "Black", "Tan"] },
      ],
    },
    {
      name: "Stainless Steel Water Bottle",
      description: "Insulated 750ml water bottle, keeps drinks cold for 24 hours.",
      sku: "HOME-BOTTLE-001",
      category: "Home & Living",
      costPrice: "9.00",
      retailPrice: "34.99",
      stock: 200,
      status: "active" as const,
      options: [
        { name: "Size", values: ["500ml", "750ml", "1L"] },
        { name: "Color", values: ["Silver", "Matte Black", "Navy Blue", "Coral"] },
      ],
    },
    {
      name: "Yoga Mat",
      description: "Non-slip eco-friendly yoga mat with carrying strap.",
      sku: "SPORT-YOGA-001",
      category: "Sport",
      costPrice: "15.00",
      retailPrice: "55.00",
      stock: 0,
      status: "inactive" as const,
      options: [],
    },
    {
      name: "Mechanical Keyboard",
      description: "Compact TKL mechanical keyboard with RGB backlight — coming soon.",
      sku: "TECH-KB-003",
      category: "Electronics",
      costPrice: "35.00",
      retailPrice: "129.99",
      stock: 0,
      status: "draft" as const,
      options: [
        { name: "Switch Type", values: ["Red (Linear)", "Blue (Clicky)", "Brown (Tactile)"] },
      ],
    },
  ];

  for (const p of sampleProducts) {
    const [product] = await db
      .insert(products)
      .values({
        name: p.name,
        description: p.description,
        sku: p.sku,
        category: p.category,
        costPrice: p.costPrice,
        retailPrice: p.retailPrice,
        stock: p.stock,
        status: p.status,
      })
      .returning();

    console.log(`  ✓ Created product: ${product.name}`);

    for (const opt of p.options) {
      const [option] = await db
        .insert(productOptions)
        .values({ productId: product.id, name: opt.name })
        .returning();

      await db.insert(productOptionValues).values(
        opt.values.map((v) => ({
          optionId: option.id,
          value: v,
          priceAdjustment: "0",
          stock: Math.floor(p.stock / opt.values.length),
        }))
      );
    }
  }

  console.log("\nSeed complete! 🎉");
  await pool.end();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
