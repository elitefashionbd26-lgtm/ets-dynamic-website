# DEPLOY — Vercel-এ লাইভ করার ধাপ

এই গাইডে শুধু deploy-এর ধাপ আছে। Supabase setup, admin বানানো, প্রোডাক্ট import — সব `README.md`-এ আছে। আগে README-এর ধাপ ১–৬ শেষ করুন, তারপর এখানে আসুন।

## আগে যা লাগবে

- GitHub account (free)
- Vercel account (free tier-ই যথেষ্ট)
- Supabase-এর ২টি মান: `NEXT_PUBLIC_SUPABASE_URL` আর `NEXT_PUBLIC_SUPABASE_ANON_KEY`

## ধাপ ১ — GitHub-এ push করুন

```bash
cd ets-dynamic-website
git init
git add .
git commit -m "ETS dynamic website"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/ets-dynamic-website.git
git push -u origin main
```

`.env.local` আর `node_modules` auto-ignore হয় (`.gitignore` দেখুন) — push করার আগে `git status`-এ ওই ২টি নেই কি না দেখে নিন।

## ধাপ ২ — Vercel-এ project বানান

1. [vercel.com](https://vercel.com) → লগইন → **Add New → Project**।
2. GitHub repo `ets-dynamic-website` বেছে নিন → **Import**।
3. Framework: **Next.js** (auto-detect হবে) — কিছু বদলাতে হবে না।
4. **Environment Variables**-এ এই ২টি বসান (README ধাপ ১ ও ৫ থেকে):
   - `NEXT_PUBLIC_SUPABASE_URL` = `https://YOUR-PROJECT-REF.supabase.co`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = `YOUR-ANON-PUBLIC-KEY`
5. ⚠️ **service_role key এখানে বসাবেন না।** শুধু উপরের ২টি।
6. **Deploy** চাপুন। ১–২ মিনিট পর লাইভ link পাবেন, যেমন `https://ets-dynamic-website.vercel.app`।

## ধাপ ৩ — Custom domain (ঐচ্ছিক, পরে করলেও হবে)

ETS-এর আসল domain `ets.elitefashionbd.xyz` পরে এখানে যুক্ত করা যাবে:

1. Vercel project → **Settings → Domains** → `ets.elitefashionbd.xyz` যোগ করুন।
2. Vercel যে DNS মান দেয় (CNAME), সেটি domain-এর DNS-এ বসান।
3. DNS ছড়াতে কিছু সময় লাগে — তারপর domain-টি এই সাইটটি দেখাবে।

> এখনই domain বদলাবেন না — আগে Vercel-এর দেওয়া link-এ সব test করে নিন।

## ধাপ ৪ — লাইভ test করুন

1. লাইভ link খুলে প্রোডাক্ট দেখা যাচ্ছে কি না দেখুন।
2. একটি test অর্ডার করুন (COD) → order-success পেজে নম্বর আসবে।
3. `/admin`-এ লগইন করে অর্ডারটি দেখুন।
4. সব ঠিক থাকলে test অর্ডারটি admin থেকে **Cancelled** করে দিন, যাতে আসল অর্ডারের সঙ্গে না মেশে।

## আপডেট করবেন কীভাবে

- Code বদলে GitHub-এ push করলেই Vercel auto-deploy করবে — আলাদা কিছু করতে হয় না।
- প্রোডাক্ট/দাম বদলাতে code বদলাতে হয় না — `/admin` থেকে বদলান, অথবা Supabase Table Editor থেকে।
