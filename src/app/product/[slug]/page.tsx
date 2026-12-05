import { notFound } from "next/navigation";
import { createServerClient } from "@/lib/supabase/server";
import { formatBDT, SITE } from "@/lib/site";
import { AddToCartButton, BuyNowButton } from "@/components/AddToCartButton";
import type { Product } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function ProductPage({ params }: { params: { slug: string } }) {
  const supabase = createServerClient();
  const { data } = await supabase
    .from("products")
    .select("*, categories(name,slug)")
    .eq("slug", params.slug)
    .eq("is_active", true)
    .single();
  const product = data as Product | null;
  if (!product) notFound();

  return (
    <div className="mt-6 grid gap-6 md:grid-cols-2">
      <div className="flex aspect-square items-center justify-center overflow-hidden rounded-2xl border-2 border-gray-100 bg-gray-50">
        {product.image_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={product.image_url} alt={product.name} className="h-full w-full object-cover" />
        ) : (
          <span className="text-gray-400">ছবি আসছে</span>
        )}
      </div>
      <div>
        {product.categories?.name && <p className="text-sm text-gray-500">{product.categories.name}</p>}
        <h1 className="mt-1 text-2xl font-black leading-tight text-black">{product.name}</h1>
        <span className="mt-3 inline-block rounded-full bg-ets-orange px-4 py-1.5 text-lg font-bold text-white">
          {formatBDT(product.price_bdt)}
        </span>
        <p className={`mt-2 text-sm font-bold ${product.stock > 0 ? "text-green-700" : "text-red-600"}`}>
          {product.stock > 0 ? `স্টক আছে (${product.stock}টি)` : "স্টক শেষ"}
        </p>
        {product.description && <p className="mt-4 whitespace-pre-line text-gray-700">{product.description}</p>}
        <div className="mt-6 flex flex-col gap-2">
          <BuyNowButton product={product} />
          <AddToCartButton product={product} />
          <a
            href={`https://wa.me/8801515213991?text=${encodeURIComponent(`আমি "${product.name}" (${formatBDT(product.price_bdt)}) কিনতে চাই।`)}`}
            target="_blank"
            rel="noreferrer"
            className="rounded-lg border-2 border-green-600 py-3 text-center text-sm font-bold text-green-700"
          >
            WhatsApp-এ অর্ডার করুন
          </a>
        </div>
        <div className="mt-6 rounded-xl bg-gray-50 p-4 text-sm text-gray-600">
          <p>ডেলিভারি: ঢাকার ভিতরে ৳80 • ঢাকার বাইরে ৳130</p>
          <p>পেমেন্ট: COD, bKash, Nagad ({SITE.bkashNagad})</p>
          <p>ত্রুটিপূর্ণ প্রোডাক্ট হলে ৭ দিনের মধ্যে return / replacement। Warranty ছাড়া বিক্রি হয়।</p>
        </div>
      </div>
    </div>
  );
}
