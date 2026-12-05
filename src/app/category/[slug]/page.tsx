import { notFound } from "next/navigation";
import { createServerClient } from "@/lib/supabase/server";
import { ProductCard } from "@/components/ProductCard";
import type { Product } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function CategoryPage({ params }: { params: { slug: string } }) {
  const supabase = createServerClient();
  const { data: category } = await supabase
    .from("categories")
    .select("id,name,slug")
    .eq("slug", params.slug)
    .single();
  if (!category) notFound();

  const { data } = await supabase
    .from("products")
    .select("*, categories(name,slug)")
    .eq("category_id", category.id)
    .eq("is_active", true)
    .order("created_at", { ascending: false });
  const products = (data as Product[]) || [];

  return (
    <div>
      <h1 className="mt-6 text-2xl font-black text-black">{category.name}</h1>
      <p className="mt-1 text-sm text-gray-600">{products.length}টি প্রোডাক্ট</p>
      {products.length === 0 ? (
        <p className="mt-6 rounded-xl border-2 border-dashed border-gray-300 p-8 text-center text-gray-600">
          এই category-তে এখনো কোনো প্রোডাক্ট যোগ হয়নি।
        </p>
      ) : (
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
