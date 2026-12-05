import Link from "next/link";
import { createServerClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { ProductCard } from "@/components/ProductCard";
import { SITE } from "@/lib/site";
import type { Category, Product } from "@/lib/types";

export const dynamic = "force-dynamic";

async function getData(q: string) {
  const supabase = createServerClient();
  let query = supabase
    .from("products")
    .select("*, categories(name,slug)")
    .eq("is_active", true)
    .order("created_at", { ascending: false });
  if (q) query = query.ilike("name", `%${q}%`);
  const [{ data: products }, { data: categories }] = await Promise.all([
    query,
    supabase.from("categories").select("id,name,slug").order("name"),
  ]);
  return {
    products: (products as Product[]) || [],
    categories: (categories as Category[]) || [],
  };
}

export default async function Home({
  searchParams,
}: {
  searchParams: { q?: string };
}) {
  const q = searchParams.q || "";
  let products: Product[] = [];
  let categories: Category[] = [];
  let error = "";
  try {
    const data = await getData(q);
    products = data.products;
    categories = data.categories;
  } catch (e) {
    error = "প্রোডাক্ট লোড করা যায়নি। Supabase connect করা আছে কি না দেখুন।";
  }

  return (
    <div>
      <section className="mt-4 rounded-2xl border-2 border-ets-orange bg-white p-5 sm:p-8">
        <h1 className="text-2xl font-black leading-tight text-black sm:text-4xl">
          Camera, Security আর Personal Care Gadget — এক জায়গায়
        </h1>
        <p className="mt-2 text-gray-600">
          Elite Tech Solution — gadget-only e-commerce business। অর্ডার করুন, Cash on Delivery-তে পেমেন্ট করুন।
          ঢাকার ভিতরে ডেলিভারি ৳80, ঢাকার বাইরে ৳130।
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          {categories.map((c) => (
            <Link key={c.id} href={`/category/${c.slug}`} className="rounded-full bg-black px-4 py-2 text-sm font-bold text-white">
              {c.name}
            </Link>
          ))}
          <a href={`https://wa.me/8801515213991`} target="_blank" rel="noreferrer" className="rounded-full bg-green-600 px-4 py-2 text-sm font-bold text-white">
            WhatsApp-এ অর্ডার: {SITE.whatsapp1}
          </a>
        </div>
      </section>

      {!isSupabaseConfigured() && (
        <p className="mt-4 rounded-lg bg-yellow-50 border border-yellow-300 p-3 text-sm text-yellow-800">
          Supabase এখনো connect করা হয়নি — README-এর ধাপ ৫ দেখে .env.local-এ URL আর anon key বসান।
        </p>
      )}
      {error && <p className="mt-4 rounded-lg bg-red-50 border border-red-300 p-3 text-sm text-red-700">{error}</p>}

      <h2 className="mt-8 text-xl font-black text-black">
        {q ? `"${q}" — খোঁজার ফলাফল (${products.length}টি)` : `সব প্রোডাক্ট (${products.length}টি)`}
      </h2>

      {products.length === 0 ? (
        <div className="mt-4 rounded-xl border-2 border-dashed border-gray-300 p-8 text-center">
          <p className="font-bold text-black">এখনো কোনো প্রোডাক্ট যোগ হয়নি</p>
          <p className="mt-1 text-sm text-gray-600">
            প্রোডাক্ট আসবে Google Sheet থেকে — README-এর ধাপ ৬ দেখে Sheet থেকে import করুন।
            Admin হলে <Link href="/admin" className="font-bold text-ets-orange underline">/admin</Link> থেকে হাতে যোগ করতে পারবেন।
          </p>
        </div>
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
