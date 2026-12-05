/** @type {import('next').NextConfig} */
const nextConfig = {
  // Product photos come from the Sheet / Supabase (any https host),
  // so plain <img> is used instead of next/image — no domain allowlist needed.
  images: { unoptimized: true },
};

module.exports = nextConfig;
