export type Category = {
  id: string;
  name: string;
  slug: string;
};

export type Product = {
  id: string;
  name: string;
  slug: string;
  category_id: string | null;
  price_bdt: number;
  image_url: string | null;
  description: string | null;
  stock: number;
  is_active: boolean;
  created_at: string;
  categories?: { name: string; slug: string } | null;
};

export type OrderItem = {
  id: string;
  order_id: string;
  product_id: string | null;
  product_name: string;
  price_bdt: number;
  qty: number;
};

export type Order = {
  id: string;
  customer_name: string;
  mobile: string;
  address: string;
  delivery_area: "inside" | "outside";
  delivery_charge: number;
  subtotal: number;
  total: number;
  payment_method: "COD" | "bKash" | "Nagad";
  txn_id: string | null;
  note: string | null;
  status: "pending" | "confirmed" | "delivered" | "cancelled";
  created_at: string;
  order_items?: OrderItem[];
};
