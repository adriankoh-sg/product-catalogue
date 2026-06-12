import { getProducts } from "@/lib/products";

export default async function AdminDashboard() {
  const allProducts = await getProducts();

  const stats = {
    total: allProducts.length,
    active: allProducts.filter((p) => p.status === "active").length,
    draft: allProducts.filter((p) => p.status === "draft").length,
    inactive: allProducts.filter((p) => p.status === "inactive").length,
    lowStock: allProducts.filter((p) => p.stock <= 5).length,
    totalStockValue: allProducts.reduce(
      (sum, p) => sum + parseFloat(p.costPrice) * p.stock,
      0
    ),
    totalRetailValue: allProducts.reduce(
      (sum, p) => sum + parseFloat(p.retailPrice) * p.stock,
      0
    ),
  };

  const statCards = [
    { label: "Total Products", value: stats.total, icon: "📦", color: "bg-blue-50 text-blue-700" },
    { label: "Active", value: stats.active, icon: "✅", color: "bg-green-50 text-green-700" },
    { label: "Draft", value: stats.draft, icon: "✏️", color: "bg-yellow-50 text-yellow-700" },
    { label: "Inactive", value: stats.inactive, icon: "⛔", color: "bg-red-50 text-red-700" },
    { label: "Low Stock (≤5)", value: stats.lowStock, icon: "⚠️", color: "bg-orange-50 text-orange-700" },
    {
      label: "Inventory Cost Value",
      value: `$${stats.totalStockValue.toFixed(2)}`,
      icon: "💰",
      color: "bg-purple-50 text-purple-700",
    },
    {
      label: "Inventory Retail Value",
      value: `$${stats.totalRetailValue.toFixed(2)}`,
      icon: "🏷️",
      color: "bg-indigo-50 text-indigo-700",
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 text-sm mt-1">Overview of your product catalogue</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card) => (
          <div key={card.label} className="bg-white rounded-xl border border-gray-200 p-5">
            <div className={`inline-flex items-center justify-center w-10 h-10 rounded-lg text-lg ${card.color} mb-3`}>
              {card.icon}
            </div>
            <p className="text-2xl font-bold text-gray-900">{card.value}</p>
            <p className="text-sm text-gray-500 mt-0.5">{card.label}</p>
          </div>
        ))}
      </div>

      {allProducts.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="text-base font-semibold text-gray-900 mb-4">Recent Products</h2>
          <ul className="divide-y divide-gray-100">
            {allProducts.slice(0, 5).map((product) => (
              <li key={product.id} className="py-3 flex items-center justify-between text-sm">
                <div>
                  <p className="font-medium text-gray-900">{product.name}</p>
                  <p className="text-gray-400 font-mono text-xs">{product.sku}</p>
                </div>
                <div className="text-right">
                  <p className="font-medium text-gray-700">${parseFloat(product.retailPrice).toFixed(2)}</p>
                  <p className="text-gray-400">Stock: {product.stock}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
