"use client";

import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { formatBDT } from "@/lib/site";
import type { Category, Order, Product } from "@/lib/types";

type Tab = "products" | "orders" | "categories";

function slugify(s: string): string {
  return s
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export default function AdminPage() {
  const supabase = createClient();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authed, setAuthed] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [checking, setChecking] = useState(true);
  const [loginError, setLoginError] = useState("");
  const [tab, setTab] = useState<Tab>("orders");
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  // নতুন প্রোডাক্ট ফর্ম
  const [pName, setPName] = useState("");
  const [pCategory, setPCategory] = useState("");
  const [pPrice, setPPrice] = useState("");
  const [pImage, setPImage] = useState("");
  const [pDesc, setPDesc] = useState("");
  const [pStock, setPStock] = useState("10");
  const [cName, setCName] = useState("");

  const checkSession = useCallback(async () => {
    setChecking(true);
    const { data } = await supabase.auth.getSession();
    const user = data.session?.user;
    if (!user) {
      setAuthed(false);
      setIsAdmin(false);
      setChecking(false);
      return;
    }
    setAuthed(true);
    const { data: profile } = await supabase
      .from("profiles")
      .select("is_admin")
      .eq("id", user.id)
      .single();
    setIsAdmin(profile?.is_admin === true);
    setChecking(false);
  }, [supabase]);

  const loadAll = useCallback(async () => {
    const [p, o, c] = await Promise.all([
      supabase.from("products").select("*, categories(name,slug)").order("created_at", { ascending: false }),
      supabase.from("orders").select("*, order_items(*)").order("created_at", { ascending: false }).limit(100),
      supabase.from("categories").select("id,name,slug").order("name"),
    ]);
    if (p.data) setProducts(p.data as Product[]);
    if (o.data) setOrders(o.data as Order[]);
    if (c.data) setCategories(c.data as Category[]);
    if (c.data && c.data.length > 0 && !pCategory) setPCategory(c.data[0].id);
  }, [supabase, pCategory]);

  useEffect(() => {
    checkSession();
  }, [checkSession]);

  useEffect(() => {
    if (authed && isAdmin) loadAll();
  }, [authed, isAdmin, loadAll]);

  async function login(e: React.FormEvent) {
    e.preventDefault();
    setLoginError("");
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      setLoginError("লগইন হয়নি: " + error.message);
      return;
    }
    await checkSession();
  }

  async function logout() {
    await supabase.auth.signOut();
    setAuthed(false);
    setIsAdmin(false);
  }

  async function addProduct(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg("");
    const price = Number(pPrice);
    if (!pName.trim() || !pCategory || !price || price <= 0) {
      setMsg("নাম, category আর সঠিক দাম দিন।");
      setBusy(false);
      return;
    }
    const { error } = await supabase.from("products").insert({
      name: pName.trim(),
      slug: slugify(pName),
      category_id: pCategory,
      price_bdt: price,
      image_url: pImage.trim() || null,
      description: pDesc.trim() || null,
      stock: Number(pStock) || 0,
      is_active: true,
    });
    setBusy(false);
    if (error) setMsg("যোগ হয়নি: " + error.message);
    else {
      setMsg("প্রোডাক্ট যোগ হয়েছে।");
      setPName(""); setPPrice(""); setPImage(""); setPDesc(""); setPStock("10");
      loadAll();
    }
  }

  async function updateProduct(id: string, patch: Partial<Product>) {
    const { error } = await supabase.from("products").update(patch).eq("id", id);
    if (error) setMsg("আপডেট হয়নি: " + error.message);
    else loadAll();
  }

  async function deleteProduct(id: string, name: string) {
    if (!confirm(`"${name}" মুছে ফেলবেন?`)) return;
    const { error } = await supabase.from("products").delete().eq("id", id);
    if (error) setMsg("মোছা যায়নি: " + error.message);
    else loadAll();
  }

  async function addCategory(e: React.FormEvent) {
    e.preventDefault();
    if (!cName.trim()) return;
    const { error } = await supabase.from("categories").insert({ name: cName.trim(), slug: slugify(cName) });
    if (error) setMsg("Category যোগ হয়নি: " + error.message);
    else {
      setMsg("Category যোগ হয়েছে।");
      setCName("");
      loadAll();
    }
  }

  async function setOrderStatus(id: string, status: Order["status"]) {
    const { error } = await supabase.from("orders").update({ status }).eq("id", id);
    if (error) setMsg("স্ট্যাটাস বদল হয়নি: " + error.message);
    else loadAll();
  }

  if (checking) return <p className="mt-10 text-center text-gray-600">যাচাই হচ্ছে…</p>;

  if (!authed) {
    return (
      <div className="mx-auto mt-10 max-w-sm rounded-2xl border-2 border-gray-200 p-6">
        <h1 className="text-xl font-black text-black">Admin Login</h1>
        <p className="mt-1 text-sm text-gray-600">শুধু admin-ই ঢুকতে পারবেন। Supabase Auth দিয়ে লগইন করুন।</p>
        <form onSubmit={login} className="mt-4 flex flex-col gap-3">
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" className="rounded-lg border-2 border-gray-200 px-3 py-2 outline-none focus:border-ets-orange" />
          <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" className="rounded-lg border-2 border-gray-200 px-3 py-2 outline-none focus:border-ets-orange" />
          {loginError && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{loginError}</p>}
          <button className="rounded-lg bg-ets-orange py-2 font-bold text-white">লগইন</button>
        </form>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="mt-10 rounded-xl border-2 border-red-300 bg-red-50 p-6 text-center">
        <p className="font-black text-red-700">আপনার admin অনুমতি নেই</p>
        <p className="mt-1 text-sm text-gray-700">
          Supabase-এ Auth → Users থেকে আপনার user-এর id নিয়ে profiles table-এ is_admin = true করুন (README-এর ধাপ ৪)।
        </p>
        <button onClick={logout} className="mt-4 rounded-full bg-black px-4 py-2 text-sm font-bold text-white">লগআউট</button>
      </div>
    );
  }

  return (
    <div className="mt-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-black text-black">Admin Dashboard</h1>
        <button onClick={logout} className="rounded-full bg-gray-100 px-4 py-2 text-sm font-bold">লগআউট</button>
      </div>
      {msg && <p className="mt-3 rounded-lg bg-gray-50 border p-3 text-sm">{msg}</p>}
      <div className="mt-4 flex gap-2">
        {(["orders", "products", "categories"] as Tab[]).map((t) => (
          <button key={t} onClick={() => setTab(t)} className={`rounded-full px-4 py-2 text-sm font-bold ${tab === t ? "bg-black text-white" : "bg-gray-100"}`}>
            {t === "orders" ? `অর্ডার (${orders.length})` : t === "products" ? `প্রোডাক্ট (${products.length})` : "Category"}
          </button>
        ))}
      </div>

      {tab === "orders" && (
        <div className="mt-4 flex flex-col gap-3">
          {orders.length === 0 && <p className="text-gray-600">এখনো কোনো অর্ডার আসেনি।</p>}
          {orders.map((o) => (
            <div key={o.id} className="rounded-xl border p-4 text-sm">
              <div className="flex flex-wrap justify-between gap-2">
                <p className="font-bold text-black">{o.customer_name} • {o.mobile}</p>
                <p className="font-black">{formatBDT(o.total)}</p>
              </div>
              <p className="mt-1 text-gray-600">{o.address} • {o.delivery_area === "inside" ? "ঢাকার ভিতরে" : "ঢাকার বাইরে"} • {o.payment_method}{o.txn_id ? ` • TrxID: ${o.txn_id}` : ""}</p>
              <ul className="mt-2 list-disc pl-5 text-gray-700">
                {(o.order_items || []).map((it) => (
                  <li key={it.id}>{it.product_name} × {it.qty} — {formatBDT(it.price_bdt * it.qty)}</li>
                ))}
              </ul>
              <p className="mt-1 text-xs text-gray-500">{new Date(o.created_at).toLocaleString("bn-BD")} • {o.id.slice(0, 8)}</p>
              <div className="mt-2 flex gap-2">
                <select value={o.status} onChange={(e) => setOrderStatus(o.id, e.target.value as Order["status"])} className="rounded-lg border-2 border-gray-200 px-2 py-1 font-bold">
                  <option value="pending">Pending</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="delivered">Delivered</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === "products" && (
        <div className="mt-4">
          <form onSubmit={addProduct} className="grid gap-2 rounded-xl bg-gray-50 p-4 sm:grid-cols-2">
            <input required value={pName} onChange={(e) => setPName(e.target.value)} placeholder="প্রোডাক্টের নাম" className="rounded-lg border-2 border-gray-200 px-3 py-2" />
            <select value={pCategory} onChange={(e) => setPCategory(e.target.value)} className="rounded-lg border-2 border-gray-200 px-3 py-2">
              {categories.map((c) => (<option key={c.id} value={c.id}>{c.name}</option>))}
            </select>
            <input required value={pPrice} onChange={(e) => setPPrice(e.target.value)} placeholder="দাম (৳)" inputMode="numeric" className="rounded-lg border-2 border-gray-200 px-3 py-2" />
            <input value={pStock} onChange={(e) => setPStock(e.target.value)} placeholder="স্টক" inputMode="numeric" className="rounded-lg border-2 border-gray-200 px-3 py-2" />
            <input value={pImage} onChange={(e) => setPImage(e.target.value)} placeholder="ছবির link (image_url) — ঐচ্ছিক" className="rounded-lg border-2 border-gray-200 px-3 py-2 sm:col-span-2" />
            <textarea value={pDesc} onChange={(e) => setPDesc(e.target.value)} placeholder="বিবরণ — ঐচ্ছিক" rows={2} className="rounded-lg border-2 border-gray-200 px-3 py-2 sm:col-span-2" />
            <button disabled={busy} className="rounded-lg bg-ets-orange py-2 font-bold text-white sm:col-span-2 disabled:opacity-50">
              {busy ? "যোগ হচ্ছে…" : "প্রোডাক্ট যোগ করুন"}
            </button>
          </form>
          <div className="mt-4 flex flex-col gap-2">
            {products.map((p) => (
              <div key={p.id} className="flex flex-wrap items-center gap-2 rounded-xl border p-3 text-sm">
                <span className="min-w-0 flex-1 font-bold text-black">{p.name} <span className="font-normal text-gray-500">({p.categories?.name})</span></span>
                <span className="font-bold">{formatBDT(p.price_bdt)}</span>
                <label className="flex items-center gap-1 text-xs">স্টক
                  <input type="number" min={0} defaultValue={p.stock} onBlur={(e) => { const v = Number(e.target.value); if (v !== p.stock) updateProduct(p.id, { stock: v }); }} className="w-16 rounded border px-1 py-1" />
                </label>
                <label className="flex items-center gap-1 text-xs">
                  <input type="checkbox" defaultChecked={p.is_active} onChange={(e) => updateProduct(p.id, { is_active: e.target.checked })} /> Active
                </label>
                <button onClick={() => deleteProduct(p.id, p.name)} className="text-red-600">মুছুন</button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "categories" && (
        <div className="mt-4">
          <form onSubmit={addCategory} className="flex gap-2">
            <input value={cName} onChange={(e) => setCName(e.target.value)} placeholder="নতুন category-র নাম" className="flex-1 rounded-lg border-2 border-gray-200 px-3 py-2" />
            <button className="rounded-lg bg-ets-orange px-4 py-2 font-bold text-white">যোগ করুন</button>
          </form>
          <ul className="mt-4 flex flex-col gap-2">
            {categories.map((c) => (
              <li key={c.id} className="rounded-xl border p-3 text-sm font-bold">{c.name} <span className="font-normal text-gray-500">/ {c.slug}</span></li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
