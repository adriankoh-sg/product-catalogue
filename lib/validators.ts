import { z } from "zod";

const toNumber = (defaultVal = 0) =>
  z.preprocess(
    (v) => (v === "" || v === undefined || v === null ? defaultVal : Number(v)),
    z.number()
  );

const toInt = (defaultVal = 0) =>
  z.preprocess(
    (v) => (v === "" || v === undefined || v === null ? defaultVal : parseInt(String(v), 10)),
    z.number().int()
  );

export const productOptionValueSchema = z.object({
  id: z.number().optional(),
  value: z.string().min(1, "Value is required"),
  priceAdjustment: toNumber(0),
  stock: toInt(0).pipe(z.number().int().min(0, "Stock cannot be negative")),
});

export const productOptionSchema = z.object({
  id: z.number().optional(),
  name: z.string().min(1, "Option name is required"),
  values: z.array(productOptionValueSchema).min(1, "At least one value is required"),
});

export const productSchema = z.object({
  name: z.string().min(1, "Product name is required").max(255),
  description: z.string().optional(),
  sku: z.string().min(1, "SKU is required").max(100),
  category: z.string().optional(),
  costPrice: toNumber(0).pipe(z.number().min(0, "Cost price cannot be negative")),
  retailPrice: toNumber(0).pipe(z.number().min(0, "Retail price cannot be negative")),
  stock: toInt(0).pipe(z.number().int().min(0, "Stock cannot be negative")),
  status: z.enum(["draft", "active", "inactive"]),
  options: z.array(productOptionSchema).default([]),
});

export const updateProductSchema = productSchema.partial().extend({
  options: z.array(productOptionSchema).optional(),
});

export type ProductFormData = z.infer<typeof productSchema>;
export type UpdateProductFormData = z.infer<typeof updateProductSchema>;
