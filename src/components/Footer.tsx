import { SITE } from "@/lib/site";

export function Footer() {
  return (
    <footer className="mt-12 border-t-2 border-ets-orange bg-gray-50">
      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-8 text-sm sm:grid-cols-3">
        <div>
          <p className="text-base font-black text-black">Elite Tech Solution</p>
          <p className="mt-1 text-gray-600">
            Gadget-only e-commerce business। Camera &amp; Security এবং Personal Care প্রোডাক্ট।
          </p>
          <p className="mt-2 text-gray-600">{SITE.address}</p>
        </div>
        <div>
          <p className="font-bold text-black">যোগাযোগ</p>
          <p className="mt-1 text-gray-600">ফোন: {SITE.phone}</p>
          <p className="text-gray-600">
            WhatsApp: {SITE.whatsapp1}, {SITE.whatsapp2}
          </p>
          <p className="text-gray-600">bKash / Nagad: {SITE.bkashNagad}</p>
        </div>
        <div>
          <p className="font-bold text-black">ডেলিভারি ও রিটার্ন</p>
          <p className="mt-1 text-gray-600">ঢাকার ভিতরে ৳80 • ঢাকার বাইরে ৳130</p>
          <p className="text-gray-600">Cash on Delivery (COD) available</p>
          <p className="text-gray-600">ত্রুটিপূর্ণ প্রোডাক্ট হলে ৭ দিনের মধ্যে return / replacement। Warranty ছাড়া বিক্রি হয়।</p>
        </div>
      </div>
      <p className="border-t py-3 text-center text-xs text-gray-500">
        © {new Date().getFullYear()} Elite Tech Solution • {SITE.domain}
      </p>
    </footer>
  );
}
