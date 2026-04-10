"use client";

import { useState, useEffect } from "react";

interface Category {
  id: string;
  name: string;
  slug: string;
  icon: string | null;
  color: string | null;
  is_active: boolean;
}

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [name, setName] = useState("");
  const [icon, setIcon] = useState("");
  const [color, setColor] = useState("#7c3aed");
  const [loading, setLoading] = useState(false);

  async function loadCategories() {
    const res = await fetch("/api/admin/categories");
    const data = await res.json();
    setCategories(data.categories ?? []);
  }

  useEffect(() => {
    loadCategories();
  }, []);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    await fetch("/api/admin/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, icon, color }),
    });

    setName("");
    setIcon("");
    setColor("#7c3aed");
    setLoading(false);
    loadCategories();
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this category?")) return;
    await fetch(`/api/admin/categories?id=${id}`, { method: "DELETE" });
    loadCategories();
  }

  return (
    <div className="px-6 pt-6">
      <h2 className="mb-4 text-xl font-bold">Categories</h2>

      {/* Add Form */}
      <form onSubmit={handleAdd} className="mb-6 rounded-xl bg-white p-4 shadow-sm border border-gray-100">
        <div className="grid grid-cols-3 gap-2 mb-3">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            placeholder="Name"
            className="col-span-2 rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary focus:outline-none"
          />
          <input
            type="text"
            value={icon}
            onChange={(e) => setIcon(e.target.value)}
            placeholder="Icon (emoji)"
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm text-center focus:border-primary focus:outline-none"
          />
        </div>
        <div className="flex gap-2">
          <input
            type="color"
            value={color}
            onChange={(e) => setColor(e.target.value)}
            className="h-9 w-9 rounded border-0 cursor-pointer"
          />
          <button
            type="submit"
            disabled={loading}
            className="flex-1 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
          >
            {loading ? "Adding..." : "Add Category"}
          </button>
        </div>
      </form>

      {/* List */}
      <div className="space-y-2">
        {categories.map((cat) => (
          <div
            key={cat.id}
            className="flex items-center justify-between rounded-xl bg-white p-3 shadow-sm border border-gray-100"
            style={{ borderLeftColor: cat.color ?? "#7c3aed", borderLeftWidth: "4px" }}
          >
            <div className="flex items-center gap-3">
              <span className="text-2xl">{cat.icon ?? "?"}</span>
              <div>
                <p className="font-medium text-sm">{cat.name}</p>
                <p className="text-xs text-gray-400">/{cat.slug}</p>
              </div>
            </div>
            <button
              onClick={() => handleDelete(cat.id)}
              className="rounded-lg bg-red-50 px-3 py-1.5 text-xs font-medium text-red-500"
            >
              Delete
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
