"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/lib/cart-context";
import type { Product } from "@/lib/types";

export function AddToCartButton({ product, label = "কার্টে যোগ করুন" }: { product: Product; label?: string }) {
  const { add } = useCart();
  const [added, setAdded] = useState(false);
  if (product.stock <= 0) {
    return (
      <button disabled className="mt-2 w-full cursor-not-allowed rounded-lg bg-gray-200 py-2 text-sm font-bold text-gray-500">
        স্টক শেষ
      </button>
    );
  }
  return (
    <button
      onClick={() => {
        add(product);
        setAdded(true);
        setTimeout(() => setAdded(false), 1500);
      }}
      className="mt-2 w-full rounded-lg bg-black py-2 text-sm font-bold text-white transition hover:bg-ets-orange"
    >
      {added ? "যোগ হয়েছে ✓" : label}
    </button>
  );
}

export function BuyNowButton({ product }: { product: Product }) {
  const { add } = useCart();
  const router = useRouter();
  if (product.stock <= 0) return null;
  return (
    <button
      onClick={() => {
        add(product);
        router.push("/checkout");
      }}
      className="w-full rounded-lg bg-ets-orange py-3 text-sm font-bold text-white transition hover:bg-black"
    >
      এখনই কিনুন
    </button>
  );
}
