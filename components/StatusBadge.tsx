import type { ProductStatus } from "@/drizzle/schema";

const statusConfig: Record<ProductStatus, { label: string; classes: string }> = {
  active: { label: "Active", classes: "bg-green-100 text-green-800" },
  inactive: { label: "Inactive", classes: "bg-red-100 text-red-800" },
  draft: { label: "Draft", classes: "bg-yellow-100 text-yellow-800" },
};

export function StatusBadge({ status }: { status: ProductStatus }) {
  const config = statusConfig[status];
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.classes}`}>
      {config.label}
    </span>
  );
}
