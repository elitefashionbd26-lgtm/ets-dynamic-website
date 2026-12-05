# Elite Tech Solution — Dynamic Website

Elite Tech Solution (ETS)-এর আসল dynamic e-commerce website-এর code।
Stack: **Next.js (App Router + TypeScript + Tailwind CSS) + Supabase + Vercel**।
এটা static demo নয় — প্রোডাক্ট, অর্ডার, admin — সব Supabase database-এ save হয়।

## এই website-এ যা আছে

- **Home (`/`)** — hero, category chip, product grid, search
- **Category (`/category/[slug]`)** — Camera & Security / Personal Care
- **Product (`/product/[slug]`)** — দাম, স্টক, Buy Now / Add to Cart, WhatsApp অর্ডার
- **Cart (`/cart`)** — localStorage-এ save হয়, পরিমাণ বাড়ানো-কমানো
- **Checkout (`/checkout`)** — নাম, মোবাইল, ঠিকানা, ডেলিভারি এলাকা, পেমেন্ট (COD / bKash / Nagad + TrxID), অর্ডার Supabase-এ save হয়, অর্ডার নম্বর দেখায়
- **Admin (`/admin`)** — Supabase Auth login, শুধু admin ঢুকতে পারবে; প্রোডাক্ট যোগ/দাম-স্টক বদল/মোছা, category যোগ, অর্ডার list ও status বদল

## ব্যবসার তথ্য (যা code-এ বসানো আছে)

- ডেলিভারি: ঢাকার ভিতরে ৳80, ঢাকার বাইরে ৳130
- পেমেন্ট: COD, bKash, Nagad — Send Money নম্বর: 01670-284079
- WhatsApp: 01515-213991, 01670-284079 • ফোন: 01670-284079
- ঠিকানা: Sector-17, Uttara, Dhaka 1230
- ত্রুটিপূর্ণ প্রোডাক্ট হলে ৭ দিনের মধ্যে return / replacement। Warranty ছাড়া বিক্রি হয়।
- Theme: সাদা background, orange `#FF6A00`, কালো bold title, orange price pill-এ সাদা লেখা।

> **গুরুত্বপূর্ণ:** প্রোডাক্টের নাম, দাম, ছবি এই code-এ বানানো হয়নি। Products table শুরুতে খালি থাকে — আসল প্রোডাক্ট আসবে আপনার Google Sheet
> (tab: **"Elite Tech Solution Products"**, ১৯ row / ১৮টি live প্রোডাক্ট) থেকে, ধাপ ৬ দেখুন।

## শুরু করার ধাপ (একটার পর একটা করুন)

### ধাপ ১ — Supabase project বানান

1. [supabase.com](https://supabase.com) → New project → নাম দিন `ets-website`।
2. Database password মনে রাখুন (এটা পরে লাগবে না, কিন্তু হারাবেন না)।
3. Project তৈরি হলে বাঁদিকে **Project Settings → API** খুলুন। সেখান থেকে ২টি জিনিস নিন:
   - **Project URL** (যেমন `https://abcd1234.supabase.co`)
   - **anon public key** (লম্বা key, `eyJ...` দিয়ে শুরু)
4. ⚠️ **service_role key কখনো নেবেন না, কোথাও বসাবেন না।** Browser-এ শুধু anon key চলে — RLS-ই data রক্ষা করে।

### ধাপ ২ — schema.sql চালান

1. Supabase Dashboard → বাঁদিকে **SQL Editor** → **New query**।
2. এই project-এর `supabase/schema.sql` ফাইলের পুরো লেখা copy করে paste করুন → **Run**।
3. এতে ৫টি table তৈরি হবে: `categories`, `profiles`, `products`, `orders`, `order_items` — আর সব table-এ RLS ON হবে।

### ধাপ ৩ — seed.sql চালান

1. SQL Editor-এ নতুন query খুলে `supabase/seed.sql` চালান।
2. এতে শুধু ২টি category তৈরি হবে: **Camera & Security** (`camera-security`) ও **Personal Care** (`personal-care`)।
3. Table Editor → `categories` খুলে দেখুন — ২টি row থাকবে। তাদের `id` (UUID) পরে import-এ লাগবে, তাই একটা নোটে লিখে রাখুন।

### ধাপ ৪ — Admin user বানান

1. Supabase Dashboard → **Authentication → Users** → **Add user** → আপনার email + শক্ত password দিন → **Create user** (auto-confirm ON রাখুন)।
2. তৈরি হওয়া user-এর **User UID** (UUID) copy করুন।
3. **SQL Editor**-এ এই query চালান (UID আর email নিজেরটা বসিয়ে):
   ```sql
   insert into public.profiles (id, email, is_admin)
   values ('PASTE-USER-UID-HERE', 'your-email@example.com', true);
   ```
4. এখন ওই email/password দিয়ে `/admin`-এ লগইন করলে dashboard খুলবে। অন্য কেউ লগইন করলেও admin পাবে না।

### ধাপ ৫ — `.env.local` বানান

1. এই project folder-এ `.env.example` ফাইলটি copy করে নাম দিন `.env.local`।
2. ভেতরে ধাপ ১-এর আসল URL আর anon key বসান:
   ```
   NEXT_PUBLIC_SUPABASE_URL=https://YOUR-PROJECT-REF.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR-ANON-PUBLIC-KEY
   ```
3. `.env.local` কখনো GitHub-এ বা কাউকে পাঠাবেন না — `.gitignore`-এ এটা block করা আছে।

### ধাপ ৬ — Google Sheet থেকে আসল প্রোডাক্ট import করুন

Sheet tab: **"Elite Tech Solution Products"**।

**সহজ পথ (কম প্রোডাক্ট হলে):** website চালু করে `/admin` থেকে একটা একটা করে যোগ করুন — নাম, category, দাম, ছবির link, স্টক।

**CSV পথ (১৮টি প্রোডাক্ট একসাথে):**

1. Google Sheet খুলে **File → Download → Comma-separated values (.csv)**।
2. `supabase/import-template.csv`-এর কলামগুলো মিলিয়ে নিন: `name, slug, category, price_bdt, image_url, description, stock, is_active`।
   - `slug`: নামের ছোট রূপ — ছোট হাতের অক্ষরে, space-এর জায়গায় `-`।
   - `category`: `camera-security` অথবা `personal-care` লিখুন।
   - `price_bdt`: শুধু সংখ্যা লিখুন (৳ চিহ্ন নয়)।
   - `is_active`: `true` লিখুন।
3. Supabase → **Table Editor → categories** খুলে ২টি category-র `id` copy করুন।
4. আপনার CSV-তে `category` কলামের জায়গায় `category_id` কলাম বানান, আর প্রতিটা row-তে ওই category-র `id` বসান। (Table Editor-এর Import সরাসরি table-এর কলাম মেলায়, তাই `category_id` লাগে।)
5. **Table Editor → products → Insert → Import data from CSV** → ফাইলটি দিন → **Import**।
6. Website-এ গিয়ে দেখুন — প্রোডাক্টগুলো home page-এ চলে এসেছে।

### ধাপ ৭ — Local-এ চালিয়ে দেখুন

```bash
npm install
npm run dev
```

ব্রাউজারে খুলুন: `http://localhost:3000`

### ধাপ ৮ — Vercel-এ deploy করুন

বিস্তারিত `DEPLOY.md`-এ আছে। সংক্ষেপে:

1. এই folder-টি GitHub-এ push করুন (`node_modules` আর `.env.local` ছাড়া)।
2. [vercel.com](https://vercel.com) → **Add New → Project** → GitHub repo বেছে নিন।
3. **Environment Variables**-এ ঠিক ধাপ ৫-এর ২টি মান বসান:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. **Deploy** চাপুন। লাইভ link পাবেন `https://<নাম>.vercel.app`।
5. ⚠️ Vercel-এও শুধু এই ২টি মানই বসাবেন — **service_role key কখনো নয়**।

### ধাপ ৯ — End-to-end test করুন

1. লাইভ সাইটে একটি প্রোডাক্ট কার্টে যোগ করুন → Checkout → নিজের নাম/মোবাইল/ঠিকানা দিয়ে COD অর্ডার করুন।
2. Order-success পেজে অর্ডার নম্বর দেখা যাবে।
3. `/admin`-এ লগইন করে **অর্ডার** ট্যাবে দেখুন — অর্ডারটি এসেছে কি না, status `Confirmed` করুন।
4. Supabase → Table Editor → `orders` আর `order_items` — দুটোতেই row থাকবে।

## Database-এর গঠন (সংক্ষেপে)

| Table | কাজ |
|---|---|
| `categories` | id, name, slug |
| `products` | id, name, slug, category_id, price_bdt, image_url, description, stock, is_active |
| `orders` | id, customer_name, mobile, address, delivery_area, delivery_charge, subtotal, total, payment_method, txn_id, note, status |
| `order_items` | id, order_id, product_id, product_name (snapshot), price_bdt (snapshot), qty |
| `profiles` | id (Auth user), email, is_admin |

RLS নিয়ম: সবাই active প্রোডাক্ট/category পড়তে পারে; কাস্টমার (login ছাড়া) শুধু অর্ডার দিতে পারে, অর্ডার পড়তে পারে না; লেখা/বদল/মোছা শুধু admin (profiles.is_admin = true) করতে পারে।

## ফাইলগুলো

```
package.json, tsconfig.json, next.config.js, tailwind.config.js, postcss.config.js
.env.example, .gitignore
src/app/            — page, category/[slug], product/[slug], cart, checkout, order-success, admin
src/components/     — Header, Footer, ProductCard, AddToCartButton
src/lib/            — site.ts (দাম/ডেলিভারি/যোগাযোগ), types.ts, cart-context.tsx, supabase/client.ts, supabase/server.ts
supabase/schema.sql — table + RLS
supabase/seed.sql   — ২টি category
supabase/import-template.csv — Sheet থেকে import-এর কলাম
README.md, DEPLOY.md
```

## সমস্যা হলে

- **প্রোডাক্ট দেখা যাচ্ছে না:** `.env.local`-এ URL/key ঠিক আছে কি না দেখুন; Supabase → Table Editor → `products`-এ `is_active = true` কি না দেখুন।
- **অর্ডার save হচ্ছে না:** ব্রাউজার console-এ error দেখুন; schema.sql পুরোটা Run হয়েছিল কি না দেখুন।
- **Admin লগইন হচ্ছে কিন্তু dashboard নয়:** ধাপ ৪-এর profiles insert হয়েছিল কি না দেখুন (SQL Editor → `select * from profiles;`)।
- **Build fail:** `npm install` আবার চালান, তারপর `npm run build` — error-এর লাইনটি দেখে জানান।
