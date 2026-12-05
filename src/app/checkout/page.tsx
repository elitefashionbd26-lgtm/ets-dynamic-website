"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useCart } from "@/lib/cart-context";
import { createClient } from "@/lib/supabase/client";
import { DELIVERY, PAYMENT_METHODS, formatBDT, type DeliveryArea } from "@/lib/site";

export default function CheckoutPage() {
  const { items, subtotal, clear } = useCart();
  const router = useRouter();
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [address, setAddress] = useState("");
  const [area, setArea] = useState<DeliveryArea>("inside");
  const [payment, setPayment] = useState<"COD" | "bKash" | "Nagad">("COD");
  const [txnId, setTxnId] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const deliveryCharge = DELIVERY[area].charge;
  const total = useMemo(() => subtotal + deliveryCharge, [subtotal, deliveryCharge]);

  async function placeOrder(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (items.length === 0) { setError("কার্ট খালি — আগে প্রোডাক্ট যোগ করুন।"); return; }
    if (!/^01[3-9]\d{8}$/.test(mobile.trim())) { setError("সঠিক মোবাইল নম্বর দিন (11 digit, 01 দিয়ে শুরু)।"); return; }
    if ((payment === "bKash" || payment === "Nagad") && !txnId.trim()) {
      setError(`${payment}-এ পেমেন্ট করে TrxID লিখুন। Send Money নম্বর: 01670-284079।`);
      return;
    }
    setBusy(true);
    try {
      const supabase = createClient();
      const { data: order, error: orderErr } = await supabase
        .from("orders")
        .insert({
          customer_name: name.trim(),
          mobile: mobile.trim(),
          address: address.trim(),
          delivery_area: area,
          delivery_charge: deliveryCharge,
          subtotal,
          total,
          payment_method: payment,
          txn_id: txnId.trim() || null,
          note: note.trim() || null,
          status: "pending",
        })
        .select("id")
        .single();
      if (orderErr || !order) throw new Error(orderErr?.message || "অর্ডার save হয়নি।");
      const rows = items.map(({ product, qty }) => ({
        order_id: order.id,
        product_id: product.id,
        product_name: product.name,
        price_bdt: product.price_bdt,
        qty,
      }));
      const { error: itemsErr } = await supabase.from("order_items").insert(rows);
      if (itemsErr) throw new Error(itemsErr.message);
      clear();
      router.push(`/order-success?order=${order.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "অর্ডার করা যায়নি। আবার চেষ্টা করুন।");
    } finally {
      setBusy(false);
    }
  }

  if (items.length === 0) {
    return (
      <div className="mt-10 text-center">
        <p className="font-bold text-black">কার্ট খালি</p>
        <Link href="/" className="mt-4 inline-block rounded-full bg-ets-orange px-5 py-2 text-sm font-bold text-white">কেনাকাটা করুন</Link>
      </div>
    );
  }

  return (
    <div className="mt-6 grid gap-6 md:grid-cols-5">
      <form onSubmit={placeOrder} className="md:col-span-3">
        <h1 className="text-2xl font-black text-black">Checkout</h1>
        <div className="mt-4 flex flex-col gap-3">
          <label className="text-sm font-bold">আপনার নাম
            <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="যেমন: মোহাম্মদ ইমতিয়াজ" className="mt-1 w-full rounded-lg border-2 border-gray-200 px-3 py-2 font-normal outline-none focus:border-ets-orange" />
          </label>
          <label className="text-sm font-bold">মোবাইল নম্বর
            <input required value={mobile} onChange={(e) => setMobile(e.target.value)} placeholder="01XXXXXXXXX" inputMode="tel" className="mt-1 w-full rounded-lg border-2 border-gray-200 px-3 py-2 font-normal outline-none focus:border-ets-orange" />
          </label>
          <label className="text-sm font-bold">ঠিকানা
            <textarea required value={address} onChange={(e) => setAddress(e.target.value)} placeholder="বাসা / রোড / এলাকা, জেলা" rows={3} className="mt-1 w-full rounded-lg border-2 border-gray-200 px-3 py-2 font-normal outline-none focus:border-ets-orange" />
          </label>
          <fieldset>
            <legend className="text-sm font-bold">ডেলিভারি এলাকা</legend>
            <div className="mt-1 flex gap-2">
              {(Object.keys(DELIVERY) as DeliveryArea[]).map((a) => (
                <button key={a} type="button" onClick={() => setArea(a)}
                  className={`rounded-full px-4 py-2 text-sm font-bold ${area === a ? "bg-black text-white" : "bg-gray-100 text-black"}`}>
                  {DELIVERY[a].label} — {formatBDT(DELIVERY[a].charge)}
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend className="text-sm font-bold">পেমেন্ট মাধ্যম</legend>
            <div className="mt-1 flex flex-wrap gap-2">
              {PAYMENT_METHODS.map((m) => (
                <button key={m.value} type="button" onClick={() => setPayment(m.value)}
                  className={`rounded-full px-4 py-2 text-sm font-bold ${payment === m.value ? "bg-ets-orange text-white" : "bg-gray-100 text-black"}`}>
                  {m.label}
                </button>
              ))}
            </div>
            {payment !== "COD" && (
              <p className="mt-2 rounded-lg bg-gray-50 p-3 text-sm text-gray-700">
                {payment} Send Money নম্বর: <b>01670-284079</b> — পেমেন্ট করে নিচে TrxID লিখুন।
              </p>
            )}
          </fieldset>
          {payment !== "COD" && (
            <label className="text-sm font-bold">TrxID
              <input value={txnId} onChange={(e) => setTxnId(e.target.value)} placeholder="যেমন: 9HX7K2..." className="mt-1 w-full rounded-lg border-2 border-gray-200 px-3 py-2 font-normal outline-none focus:border-ets-orange" />
            </label>
          )}
          <label className="text-sm font-bold">নোট (ঐচ্ছিক)
            <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="কিছু জানাতে চাইলে লিখুন" className="mt-1 w-full rounded-lg border-2 border-gray-200 px-3 py-2 font-normal outline-none focus:border-ets-orange" />
          </label>
          {error && <p className="rounded-lg bg-red-50 border border-red-300 p-3 text-sm text-red-700">{error}</p>}
          <button type="submit" disabled={busy} className="rounded-lg bg-ets-orange py-3 font-bold text-white disabled:opacity-50">
            {busy ? "অর্ডার হচ্ছে…" : `অর্ডার করুন — ${formatBDT(total)}`}
          </button>
        </div>
      </form>

      <aside className="md:col-span-2">
        <div className="rounded-xl bg-gray-50 p-4">
          <h2 className="font-black text-black">অর্ডার সারাংশ</h2>
          {items.map(({ product, qty }) => (
            <p key={product.id} className="mt-2 flex justify-between text-sm">
              <span>{product.name} × {qty}</span><span className="font-bold">{formatBDT(product.price_bdt * qty)}</span>
            </p>
          ))}
          <hr className="my-3" />
          <p className="flex justify-between text-sm"><span>সাবটোটাল</span><span>{formatBDT(subtotal)}</span></p>
          <p className="mt-1 flex justify-between text-sm"><span>ডেলিভারি ({DELIVERY[area].label})</span><span>{formatBDT(deliveryCharge)}</span></p>
          <p className="mt-2 flex justify-between text-base font-black"><span>মোট</span><span>{formatBDT(total)}</span></p>
        </div>
      </aside>
    </div>
  );
}
