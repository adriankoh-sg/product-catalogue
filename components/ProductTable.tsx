"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { StatusBadge } from "./StatusBadge";
import type { Product } from "@/drizzle/schema";

type ProductWithOptions = Product & {
  options: {
    id: number;
    name: string;
    values: { id: number; value: string; priceAdjustment: string; stock: number }[];
  }[];
};

type Props = {
  products: ProductWithOptions[];
};

export function ProductTable({ products }: Props) {
  const router = useRouter();
  const [deleting, setDeleting] = useState<number | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleDelete = async (id: number, name: string) => {
    if (!confirm(`Delete "${name}"? This cannot be undone.`)) return;
    setDeleting(id);
    try {
      const res = await fetch(`/api/products/${id}`, { method: "DELETE" });
      if (!res.ok) {
        const err = await res.json();
        alert(err.error || "Failed to delete product");
        return;
      }
      startTransition(() => router.refresh());
    } finally {
      setDeleting(null);
    }
  };

  if (products.length === 0) {
    return (
      <div className="text-center py-16 text-gray-500">
        <p className="text-4xl mb-3">📦</p>
        <p className="text-lg font-medium">No products found</p>
        <p className="text-sm mt-1">Create your first product to get started.</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200 text-sm">
        <thead className="bg-gray-50">
          <tr>
            <th className="th">Product</th>
            <th className="th">SKU</th>
            <th className="th">Category</th>
            <th className="th">Cost</th>
            <th className="th">Retail</th>
            <th className="th">Margin</th>
            <th className="th">Stock</th>
            <th className="th">Options</th>
            <th className="th">Status</th>
            <th className="th text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-100">
          {products.map((product) => {
            const cost = parseFloat(product.costPrice);
            const retail = parseFloat(product.retailPrice);
            const margin = retail > 0 ? (((retail - cost) / retail) * 100).toFixed(1) : "—";
            const isDeleting = deleting === product.id || isPending;

            return (
              <tr key={product.id} className="hover:bg-gray-50 transition-colors">
                <td className="td font-medium text-gray-900">{product.name}</td>
                <td className="td text-gray-500 font-mono text-xs">{product.sku}</td>
                <td className="td text-gray-500">{product.category || "—"}</td>
                <td className="td text-gray-700">${cost.toFixed(2)}</td>
                <td className="td text-gray-700">${retail.toFixed(2)}</td>
                <td className="td">
                  <span className={`font-medium ${parseFloat(margin) >= 0 ? "text-green-600" : "text-red-600"}`}>
                    {margin !== "—" ? `${margin}%` : "—"}
                  </span>
                </td>
                <td className="td text-gray-700">{product.stock}</td>
                <td className="td">
                  {product.options.length > 0 ? (
                    <span className="text-xs text-gray-500">
                      {product.options.map((o) => o.name).join(", ")}
                    </span>
                  ) : (
                    <span className="text-xs text-gray-300">—</span>
                  )}
                </td>
                <td className="td">
                  <StatusBadge status={product.status} />
                </td>
                <td className="td text-right space-x-3 whitespace-nowrap">
                  <Link href={`/admin/products/${product.id}/edit`} className="text-blue-600 hover:text-blue-800 font-medium">
                    Edit
                  </Link>
                  <button
                    onClick={() => handleDelete(product.id, product.name)}
                    disabled={isDeleting}
                    className="text-red-500 hover:text-red-700 font-medium disabled:opacity-40"
                  >
                    {deleting === product.id ? "Deleting..." : "Delete"}
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
