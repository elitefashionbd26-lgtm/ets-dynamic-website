"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useCart } from "@/lib/cart-context";
import { SITE } from "@/lib/site";
import type { Category } from "@/lib/types";

export function Header({ categories }: { categories: Category[] }) {
  const { count } = useCart();
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const [q, setQ] = useState(searchParams.get("q") || "");

  function onSearch(e: React.FormEvent) {
    e.preventDefault();
    router.push(q.trim() ? `/?q=${encodeURIComponent(q.trim())}` : "/");
  }

  return (
    <header className="sticky top-0 z-40 border-b-2 border-ets-orange bg-white">
      <div className="mx-auto max-w-6xl px-4">
        <div className="flex items-center justify-between gap-3 py-3">
          <Link href="/" className="flex items-center gap-2">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-ets-orange text-lg font-black text-white">
              ETS
            </span>
            <span className="leading-tight">
              <span className="block text-base font-black text-black sm:text-lg">Elite Tech Solution</span>
              <span className="block text-xs text-gray-500">Gadget • Camera • Personal Care</span>
            </span>
          </Link>
          <div className="flex items-center gap-2">
            <a
              href={`https://wa.me/8801515213991`}
              target="_blank"
              rel="noreferrer"
              className="hidden rounded-full border-2 border-green-600 px-3 py-1.5 text-xs font-bold text-green-700 sm:block"
            >
              WhatsApp: {SITE.whatsapp1}
            </a>
            <Link href="/cart" className="relative rounded-full bg-black px-4 py-2 text-sm font-bold text-white">
              কার্ট {count > 0 && <span className="ml-1 rounded-full bg-ets-orange px-2 py-0.5 text-xs">{count}</span>}
            </Link>
          </div>
        </div>
        <form onSubmit={onSearch} className="flex gap-2 pb-3">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="প্রোডাক্ট খুঁজুন… যেমন: camera, trimmer"
            className="w-full rounded-lg border-2 border-gray-200 px-3 py-2 text-sm outline-none focus:border-ets-orange"
          />
          <button type="submit" className="rounded-lg bg-ets-orange px-4 py-2 text-sm font-bold text-white">
            খুঁজুন
          </button>
        </form>
        <nav className="flex gap-2 overflow-x-auto pb-3 text-sm font-bold">
          <Link
            href="/"
            className={`whitespace-nowrap rounded-full px-3 py-1 ${pathname === "/" ? "bg-black text-white" : "bg-gray-100 text-black"}`}
          >
            সব প্রোডাক্ট
          </Link>
          {categories.map((c) => (
            <Link
              key={c.id}
              href={`/category/${c.slug}`}
              className={`whitespace-nowrap rounded-full px-3 py-1 ${pathname === `/category/${c.slug}` ? "bg-black text-white" : "bg-gray-100 text-black"}`}
            >
              {c.name}
            </Link>
          ))}
          <Link href="/admin" className="ml-auto whitespace-nowrap rounded-full bg-gray-100 px-3 py-1 text-gray-600">
            Admin
          </Link>
        </nav>
      </div>
    </header>
  );
}
