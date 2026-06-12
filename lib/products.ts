import { db } from "@/lib/db";
import { products, productOptions, productOptionValues } from "@/drizzle/schema";
import { eq } from "drizzle-orm";
import type { ProductFormData } from "@/lib/validators";

export async function getProducts() {
  return db.query.products.findMany({
    with: { options: { with: { values: true } } },
    orderBy: (p, { desc }) => [desc(p.createdAt)],
  });
}

export async function getProductById(id: number) {
  return db.query.products.findFirst({
    where: eq(products.id, id),
    with: { options: { with: { values: true } } },
  });
}

export async function createProduct(data: ProductFormData) {
  return db.transaction(async (tx) => {
    const [product] = await tx
      .insert(products)
      .values({
        name: data.name,
        description: data.description,
        sku: data.sku,
        category: data.category,
        costPrice: String(data.costPrice),
        retailPrice: String(data.retailPrice),
        stock: data.stock,
        status: data.status,
      })
      .returning();

    for (const opt of data.options) {
      const [option] = await tx
        .insert(productOptions)
        .values({ productId: product.id, name: opt.name })
        .returning();

      if (opt.values.length > 0) {
        await tx.insert(productOptionValues).values(
          opt.values.map((v) => ({
            optionId: option.id,
            value: v.value,
            priceAdjustment: String(v.priceAdjustment),
            stock: v.stock,
          }))
        );
      }
    }

    return product;
  });
}

export async function updateProduct(id: number, data: ProductFormData) {
  return db.transaction(async (tx) => {
    const [product] = await tx
      .update(products)
      .set({
        name: data.name,
        description: data.description,
        sku: data.sku,
        category: data.category,
        costPrice: String(data.costPrice),
        retailPrice: String(data.retailPrice),
        stock: data.stock,
        status: data.status,
        updatedAt: new Date(),
      })
      .where(eq(products.id, id))
      .returning();

    // Replace all options
    await tx.delete(productOptions).where(eq(productOptions.productId, id));

    for (const opt of data.options) {
      const [option] = await tx
        .insert(productOptions)
        .values({ productId: id, name: opt.name })
        .returning();

      if (opt.values.length > 0) {
        await tx.insert(productOptionValues).values(
          opt.values.map((v) => ({
            optionId: option.id,
            value: v.value,
            priceAdjustment: String(v.priceAdjustment),
            stock: v.stock,
          }))
        );
      }
    }

    return product;
  });
}

export async function deleteProduct(id: number) {
  const [product] = await db
    .delete(products)
    .where(eq(products.id, id))
    .returning();
  return product;
}
