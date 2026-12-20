export type CartLine = {
  id: string;
  productId: string;
  slug: string;
  name: string;
  image: string;
  variant: string | null;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
  stock: number;
  price: number;
  compareAtPrice: number | null;
};

export type CartSummary = {
  id: string | null;
  items: CartLine[];
  count: number;
  subtotal: number;
  savings: number;
};

export type ProductCardData = {
  id: string;
  slug: string;
  name: string;
  price: number;
  compareAtPrice: number | null;
  rating: number;
  reviewCount: number;
  badge: string | null;
  stock: number;
  image: string;
  categoryName?: string;
  isBestSeller?: boolean;
};

export type SessionUserView = {
  id: string;
  name: string;
  email: string;
  role: "CUSTOMER" | "ADMIN";
};
