import Link from "next/link";
import { Suspense } from "react";

function SuccessContent({ orderId }: { orderId: string }) {
  return (
    <div className="mt-10 rounded-2xl border-2 border-ets-orange p-8 text-center">
      <p className="text-3xl font-black text-black">অর্ডার সফল হয়েছে!</p>
      <p className="mt-2 text-gray-600">আপনার অর্ডারটি আমরা পেয়েছি। শীঘ্রই ফোনে confirm করা হবে।</p>
      <p className="mt-4 text-sm text-gray-500">অর্ডার নম্বর</p>
      <p className="break-all font-mono text-sm font-bold text-black">{orderId}</p>
      <div className="mt-6 flex justify-center gap-2">
        <Link href="/" className="rounded-full bg-ets-orange px-5 py-2 text-sm font-bold text-white">আরও কেনাকাটা করুন</Link>
        <a
          href={`https://wa.me/8801515213991?text=${encodeURIComponent(`আমার অর্ডার নম্বর: ${orderId} — confirm করবেন কি?`)}`}
          target="_blank"
          rel="noreferrer"
          className="rounded-full bg-green-600 px-5 py-2 text-sm font-bold text-white"
        >
          WhatsApp-এ জানান
        </a>
      </div>
    </div>
  );
}

export default function OrderSuccess({ searchParams }: { searchParams: { order?: string } }) {
  const orderId = searchParams.order || "";
  if (!orderId) {
    return (
      <div className="mt-10 text-center">
        <p className="font-bold">কোনো অর্ডার নম্বর পাওয়া যায়নি।</p>
        <Link href="/" className="mt-4 inline-block rounded-full bg-ets-orange px-5 py-2 text-sm font-bold text-white">হোমে ফিরুন</Link>
      </div>
    );
  }
  return (
    <Suspense>
      <SuccessContent orderId={orderId} />
    </Suspense>
  );
}
