export const SITE = {
  name: "Elite Tech Solution",
  shortName: "ETS",
  domain: "ets.elitefashionbd.xyz",
  phone: "01670-284079",
  whatsapp1: "01515-213991",
  whatsapp2: "01670-284079",
  bkashNagad: "01670-284079",
  address: "Sector-17, Uttara, Dhaka 1230",
};

export const DELIVERY = {
  inside: { label: "ঢাকার ভিতরে", charge: 80 },
  outside: { label: "ঢাকার বাইরে", charge: 130 },
} as const;

export type DeliveryArea = keyof typeof DELIVERY;

export const PAYMENT_METHODS = [
  { value: "COD", label: "Cash on Delivery (COD)" },
  { value: "bKash", label: "bKash (Send Money)" },
  { value: "Nagad", label: "Nagad (Send Money)" },
] as const;

export function formatBDT(n: number): string {
  return `৳${Number(n || 0).toLocaleString("en-IN")}`;
}

export function whatsappLink(text: string): string {
  return `https://wa.me/8801515213991?text=${encodeURIComponent(text)}`;
}
