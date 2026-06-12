import { ProductForm } from "@/components/ProductForm";

export default function NewProductPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">New Product</h1>
        <p className="text-gray-500 text-sm mt-1">Add a new product to your catalogue</p>
      </div>
      <ProductForm />
    </div>
  );
}
