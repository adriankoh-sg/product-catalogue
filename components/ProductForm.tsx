"use client";

import { useForm, useFieldArray, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { productSchema, type ProductFormData } from "@/lib/validators";
import { useRouter } from "next/navigation";
import { useState } from "react";

type Props = {
  defaultValues?: Partial<ProductFormData>;
  productId?: number;
};

export function ProductForm({ defaultValues, productId }: Props) {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ProductFormData>({
    resolver: zodResolver(productSchema) as Resolver<ProductFormData>,
    defaultValues: {
      name: "",
      description: "",
      sku: "",
      category: "",
      costPrice: 0,
      retailPrice: 0,
      stock: 0,
      status: "draft",
      options: [],
      ...defaultValues,
    },
  });

  const { fields: optionFields, append: appendOption, remove: removeOption } = useFieldArray({
    control,
    name: "options",
  });

  const onSubmit = async (data: ProductFormData) => {
    setServerError(null);
    try {
      const url = productId ? `/api/products/${productId}` : "/api/products";
      const method = productId ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const err = await res.json();
        setServerError(err.error || "Something went wrong");
        return;
      }
      router.push("/admin/products");
      router.refresh();
    } catch {
      setServerError("Network error. Please try again.");
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
      {serverError && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
          {serverError}
        </div>
      )}

      {/* Basic Info */}
      <section className="bg-white rounded-xl border border-gray-200 p-6 space-y-5">
        <h2 className="text-base font-semibold text-gray-900">Basic Information</h2>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Product Name *</label>
            <input {...register("name")} className="input-field" placeholder="e.g. Classic T-Shirt" />
            {errors.name && <p className="field-error">{errors.name.message}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">SKU *</label>
            <input {...register("sku")} className="input-field" placeholder="e.g. TSHIRT-001" />
            {errors.sku && <p className="field-error">{errors.sku.message}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
            <input {...register("category")} className="input-field" placeholder="e.g. Apparel" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Status *</label>
            <select {...register("status")} className="input-field">
              <option value="draft">Draft</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
            {errors.status && <p className="field-error">{errors.status.message}</p>}
          </div>
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea {...register("description")} rows={3} className="input-field" placeholder="Product description..." />
          </div>
        </div>
      </section>

      {/* Pricing & Stock */}
      <section className="bg-white rounded-xl border border-gray-200 p-6 space-y-5">
        <h2 className="text-base font-semibold text-gray-900">Pricing & Stock</h2>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Cost Price ($) *</label>
            <input {...register("costPrice")} type="number" step="0.01" min="0" className="input-field" placeholder="0.00" />
            {errors.costPrice && <p className="field-error">{errors.costPrice.message}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Retail Price ($) *</label>
            <input {...register("retailPrice")} type="number" step="0.01" min="0" className="input-field" placeholder="0.00" />
            {errors.retailPrice && <p className="field-error">{errors.retailPrice.message}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Stock Qty *</label>
            <input {...register("stock")} type="number" min="0" className="input-field" placeholder="0" />
            {errors.stock && <p className="field-error">{errors.stock.message}</p>}
          </div>
        </div>
      </section>

      {/* Product Options */}
      <section className="bg-white rounded-xl border border-gray-200 p-6 space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-gray-900">Product Options</h2>
          <button
            type="button"
            onClick={() => appendOption({ name: "", values: [{ value: "", priceAdjustment: 0, stock: 0 }] })}
            className="btn-secondary text-sm"
          >
            + Add Option
          </button>
        </div>

        {optionFields.length === 0 && (
          <p className="text-sm text-gray-400 italic">No options added. Click &quot;Add Option&quot; to add variants like Size or Color.</p>
        )}

        <div className="space-y-6">
          {optionFields.map((optField, optIndex) => (
            <OptionGroup
              key={optField.id}
              optIndex={optIndex}
              control={control}
              register={register}
              errors={errors}
              onRemove={() => removeOption(optIndex)}
            />
          ))}
        </div>
      </section>

      {/* Actions */}
      <div className="flex items-center justify-end gap-3">
        <button type="button" onClick={() => router.back()} className="btn-secondary">
          Cancel
        </button>
        <button type="submit" disabled={isSubmitting} className="btn-primary">
          {isSubmitting ? "Saving..." : productId ? "Update Product" : "Create Product"}
        </button>
      </div>
    </form>
  );
}

function OptionGroup({
  optIndex,
  control,
  register,
  errors,
  onRemove,
}: {
  optIndex: number;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  control: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  register: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  errors: any;
  onRemove: () => void;
}) {
  const { fields: valueFields, append: appendValue, remove: removeValue } = useFieldArray({
    control,
    name: `options.${optIndex}.values`,
  });

  return (
    <div className="border border-gray-200 rounded-lg p-4 space-y-4">
      <div className="flex items-start gap-3">
        <div className="flex-1">
          <label className="block text-sm font-medium text-gray-700 mb-1">Option Name *</label>
          <input
            {...register(`options.${optIndex}.name`)}
            className="input-field"
            placeholder="e.g. Color, Size"
          />
          {errors.options?.[optIndex]?.name && (
            <p className="field-error">{errors.options[optIndex].name.message}</p>
          )}
        </div>
        <button type="button" onClick={onRemove} className="mt-6 text-red-500 hover:text-red-700 text-sm font-medium">
          Remove
        </button>
      </div>

      <div className="space-y-2">
        <label className="block text-sm font-medium text-gray-600">Values</label>
        {valueFields.length > 0 && (
          <div className="flex items-center gap-2 px-0.5">
            <span className="flex-1 text-xs font-medium text-gray-500">Value</span>
            <span className="w-32 text-xs font-medium text-gray-500">Price Adjustment ($)</span>
            <span className="w-24 text-xs font-medium text-gray-500">Stock Qty</span>
            <span className="w-5" />
          </div>
        )}
        {valueFields.map((valField, valIndex) => (
          <div key={valField.id} className="flex items-center gap-2">
            <input
              {...register(`options.${optIndex}.values.${valIndex}.value`)}
              className="input-field flex-1"
              placeholder="e.g. Red"
            />
            <input
              {...register(`options.${optIndex}.values.${valIndex}.priceAdjustment`)}
              type="number"
              step="0.01"
              className="input-field w-32"
              placeholder="0.00"
            />
            <input
              {...register(`options.${optIndex}.values.${valIndex}.stock`)}
              type="number"
              min="0"
              className="input-field w-24"
              placeholder="0"
            />
            <button
              type="button"
              onClick={() => removeValue(valIndex)}
              className="text-gray-400 hover:text-red-500 transition-colors flex-shrink-0"
              title="Remove value"
            >
              ✕
            </button>
          </div>
        ))}
        {errors.options?.[optIndex]?.values && (
          <p className="field-error">{errors.options[optIndex].values.message}</p>
        )}
        <button
          type="button"
          onClick={() => appendValue({ value: "", priceAdjustment: 0, stock: 0 })}
          className="text-sm text-blue-600 hover:text-blue-800 font-medium"
        >
          + Add Value
        </button>
      </div>
    </div>
  );
}
