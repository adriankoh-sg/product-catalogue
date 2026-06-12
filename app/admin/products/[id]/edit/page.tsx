import { notFound } from "next/navigation";
import { getProductById } from "@/lib/products";
import { ProductForm } from "@/components/ProductForm";
import type { ProductFormData } from "@/lib/validators";

type Params = Promise<{ id: string }>;

export default async function EditProductPage({ params }: { params: Params }) {
  const { id } = await params;
  const product = await getProductById(Number(id));

  if (!product) notFound();

  const defaultValues: Partial<ProductFormData> = {
    name: product.name,
    description: product.description ?? "",
    sku: product.sku,
    category: product.category ?? "",
    costPrice: parseFloat(product.costPrice),
    retailPrice: parseFloat(product.retailPrice),
    stock: product.stock,
    status: product.status,
    options: product.options.map((opt) => ({
      id: opt.id,
      name: opt.name,
      values: opt.values.map((v) => ({
        id: v.id,
        value: v.value,
        priceAdjustment: parseFloat(v.priceAdjustment),
        stock: v.stock,
      })),
    })),
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Edit Product</h1>
        <p className="text-gray-500 text-sm mt-1">
          Editing: <span className="font-medium text-gray-700">{product.name}</span>
        </p>
      </div>
      <ProductForm defaultValues={defaultValues} productId={product.id} />
    </div>
  );
}
