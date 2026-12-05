import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Suspense } from "react";
import "./globals.css";
import { CartProvider } from "@/lib/cart-context";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { createServerClient } from "@/lib/supabase/server";
import type { Category } from "@/lib/types";

export const metadata: Metadata = {
  title: "Elite Tech Solution — Gadget, Camera & Personal Care",
  description: "Elite Tech Solution — Camera & Security এবং Personal Care gadget। ঢাকার ভিতরে ডেলিভারি ৳80, ঢাকার বাইরে ৳130। Cash on Delivery available।",
};

export const dynamic = "force-dynamic";

async function getCategories(): Promise<Category[]> {
  try {
    const supabase = createServerClient();
    const { data } = await supabase.from("categories").select("id,name,slug").order("name");
    return (data as Category[]) || [];
  } catch {
    return [];
  }
}

export default async function RootLayout({ children }: { children: ReactNode }) {
  const categories = await getCategories();
  return (
    <html lang="bn">
      <body>
        <CartProvider>
          <Suspense>
            <Header categories={categories} />
          </Suspense>
          <main className="mx-auto min-h-[60vh] max-w-6xl px-4">{children}</main>
          <Footer />
        </CartProvider>
      </body>
    </html>
  );
}
