import Link from "next/link";
import { Suspense } from "react";
import { getProducts } from "@/lib/products";
import { ProductTable } from "@/components/ProductTable";
import { ProductFilters } from "@/components/ProductFilters";

type SearchParams = Promise<{ search?: string; status?: string }>;

export default async function ProductsPage({ searchParams }: { searchParams: SearchParams }) {
  const { search, status } = await searchParams;

  let allProducts = await getProducts();

  if (search) {
    const q = search.toLowerCase();
    allProducts = allProducts.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.category?.toLowerCase().includes(q)
    );
  }

  if (status && status !== "all") {
    allProducts = allProducts.filter((p) => p.status === status);
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Products</h1>
          <p className="text-gray-500 text-sm mt-1">
            {allProducts.length} product{allProducts.length !== 1 ? "s" : ""} found
          </p>
        </div>
        <Link href="/admin/products/new" className="btn-primary">
          + New Product
        </Link>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-4">
        <Suspense>
          <ProductFilters />
        </Suspense>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <ProductTable products={allProducts} />
      </div>
    </div>
  );
}
