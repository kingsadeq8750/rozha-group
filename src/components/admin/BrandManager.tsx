"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Plus, Trash2, Loader2, Eye, EyeOff, X } from "lucide-react";

type Brand = {
  id: string;
  name: string;
  slug: string;
  logo: string | null;
  country: string | null;
  isActive: boolean;
  _count: { products: number };
};

export function BrandManager({ brands }: { brands: Brand[] }) {
  const router = useRouter();
  const [showAdd, setShowAdd] = useState(false);
  const [loading, setLoading] = useState<string | null>(null);
  const [form, setForm] = useState({ name: "", country: "", logo: "" });

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (form.name.trim().length < 2) {
      toast.error("نام حداقل ۲ حرف");
      return;
    }
    setLoading("add");
    try {
      const res = await fetch("/api/admin/brands", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name.trim(),
          country: form.country.trim(),
          logo: form.logo.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "خطا");
        return;
      }
      toast.success("برند اضافه شد ✅");
      setForm({ name: "", country: "", logo: "" });
      setShowAdd(false);
      router.refresh();
    } catch {
      toast.error("خطا");
    } finally {
      setLoading(null);
    }
  }

  async function toggle(id: string, isActive: boolean) {
    setLoading(`t-${id}`);
    try {
      const res = await fetch(`/api/admin/brands/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !isActive }),
      });
      if (!res.ok) return;
      toast.success("انجام شد");
      router.refresh();
    } finally {
      setLoading(null);
    }
  }

  async function del(id: string, name: string) {
    if (!confirm(`برند «${name}» حذف شود؟`)) return;
    setLoading(`d-${id}`);
    try {
      const res = await fetch(`/api/admin/brands/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "خطا");
        return;
      }
      toast.success("حذف شد");
      router.refresh();
    } finally {
      setLoading(null);
    }
  }

  return (
    <div className="space-y-3">
      <button
        onClick={() => setShowAdd((s) => !s)}
        className="w-full bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold py-2.5 rounded-xl flex items-center justify-center gap-1.5"
      >
        {showAdd ? (
          <>
            <X className="w-4 h-4" />
</>
                  )}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
