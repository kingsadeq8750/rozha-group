"use client";

import { useEffect } from "react";
import { useCart } from "@/components/providers/CartProvider";
import toast from "react-hot-toast";

export function ClearCartOnSuccess({ when }: { when: boolean }) {
  const { clear } = useCart();

  useEffect(() => {
    if (when) {
      clear();
      toast.success("پرداخت با موفقیت انجام شد 🎉");
    }
  }, [when, clear]);

  return null;
}
