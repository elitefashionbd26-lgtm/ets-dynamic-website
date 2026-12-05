"use client";

import Link from "next/link";
import { useCart } from "@/lib/cart-context";
import { DELIVERY, formatBDT } from "@/lib/site";

export default function CartPage() {
  const { items, subtotal, setQty, remove, clear } = useCart();

  if (items.length === 0) {
    return (
      <div className="mt-10 rounded-xl border-2 border-dashed border-gray-300 p-8 text-center">
        <p className="text-lg font-black text-black">কার্ট খালি</p>
        <p className="mt-1 text-sm text-gray-600">প্রোডাক্ট যোগ করে এখানে দেখুন।</p>
        <Link href="/" className="mt-4 inline-block rounded-full bg-ets-orange px-5 py-2 text-sm font-bold text-white">
          কেনাকাটা শুরু করুন
        </Link>
      </div>
    );
  }

  return (
    <div className="mt-6">
      <h1 className="text-2xl font-black text-black">আপনার কার্ট</h1>
      <div className="mt-4 flex flex-col gap-3">
        {items.map(({ product, qty }) => (
          <div key={product.id} className="flex items-center gap-3 rounded-xl border p-3">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-gray-50">
              {product.image_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={product.image_url} alt={product.name} className="h-full w-full object-cover" />
              ) : (
                <span className="text-xs text-gray-400">ছবি নেই</span>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <Link href={`/product/${product.slug}`} className="block truncate text-sm font-bold text-black">
                {product.name}
              </Link>
              <p className="text-sm text-gray-600">{formatBDT(product.price_bdt)} × {qty}</p>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => setQty(product.id, qty - 1)} className="h-8 w-8 rounded-full bg-gray-100 font-bold">−</button>
              <span className="w-6 text-center font-bold">{qty}</span>
              <button onClick={() => setQty(product.id, qty + 1)} className="h-8 w-8 rounded-full bg-gray-100 font-bold">+</button>
            </div>
            <p className="w-20 text-right text-sm font-bold">{formatBDT(product.price_bdt * qty)}</p>
            <button onClick={() => remove(product.id)} className="text-sm text-red-600">মুছুন</button>
          </div>
        ))}
      </div>

      <div className="mt-6 rounded-xl bg-gray-50 p-4 text-sm">
        <p className="flex justify-between"><span>সাবটোটাল</span><span className="font-bold">{formatBDT(subtotal)}</span></p>
        <p className="mt-1 flex justify-between text-gray-600">
          <span>ডেলিভারি চার্জ</span><span>ঢাকার ভিতরে {formatBDT(DELIVERY.inside.charge)} • বাইরে {formatBDT(DELIVERY.outside.charge)} (checkout-এ যোগ হবে)</span>
        </p>
        <div className="mt-4 flex gap-2">
          <Link href="/checkout" className="flex-1 rounded-lg bg-ets-orange py-3 text-center font-bold text-white">
            Checkout করুন
          </Link>
          <button onClick={clear} className="rounded-lg border-2 border-gray-300 px-4 py-3 font-bold text-gray-600">
            কার্ট খালি করুন
          </button>
        </div>
      </div>
    </div>
  );
}
