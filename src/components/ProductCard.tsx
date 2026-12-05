import Link from "next/link";
import { formatBDT } from "@/lib/site";
import type { Product } from "@/lib/types";
import { AddToCartButton } from "./AddToCartButton";

export function ProductCard({ product }: { product: Product }) {
  return (
    <div className="flex flex-col overflow-hidden rounded-xl border-2 border-gray-100 bg-white shadow-sm transition hover:border-ets-orange hover:shadow-md">
      <Link href={`/product/${product.slug}`} className="block">
        <div className="flex aspect-square items-center justify-center bg-gray-50">
          {product.image_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={product.image_url} alt={product.name} className="h-full w-full object-cover" loading="lazy" />
          ) : (
            <span className="px-4 text-center text-sm text-gray-400">ছবি আসছে</span>
          )}
        </div>
      </Link>
      <div className="flex flex-1 flex-col gap-1 p-3">
        {product.categories?.name && (
          <span className="text-xs text-gray-500">{product.categories.name}</span>
        )}
        <Link href={`/product/${product.slug}`}>
          <h3 className="line-clamp-2 text-sm font-bold leading-snug text-black">{product.name}</h3>
        </Link>
        <div className="mt-auto flex items-center justify-between pt-2">
          <span className="rounded-full bg-ets-orange px-3 py-1 text-sm font-bold text-white">
            {formatBDT(product.price_bdt)}
          </span>
          <span className={`text-xs ${product.stock > 0 ? "text-green-700" : "text-red-600"}`}>
            {product.stock > 0 ? `স্টক: ${product.stock}` : "স্টক শেষ"}
          </span>
        </div>
        <AddToCartButton product={product} />
      </div>
    </div>
  );
}
