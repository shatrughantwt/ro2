"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { DELIVERY_FEE } from "@/lib/store/categories";
import type { Product } from "@/lib/types";

export type CartLine = {
  key: string;
  kind: "product" | "extra";
  name: string;
  price: number;
  compareAt: number;
  quantity: number;
  productSlug?: string;
  size?: string;
  garment?: string;
  color?: string;
  sizes?: string[];
};

type CartContextValue = {
  lines: CartLine[];
  ready: boolean;
  count: number;
  subtotal: number;
  savings: number;
  deliveryFee: number;
  total: number;
  drawerOpen: boolean;
  addProduct: (product: Product, size?: string, quantity?: number) => void;
  addExtra: (name: string, price: number, quantity?: number) => void;
  setQuantity: (key: string, quantity: number) => void;
  setSize: (key: string, size: string) => void;
  remove: (key: string) => void;
  clear: () => void;
  openCart: () => void;
  closeCart: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "ss-cart-v1";

function readStored(): CartLine[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (line): line is CartLine =>
        Boolean(line) &&
        typeof line === "object" &&
        typeof (line as CartLine).key === "string" &&
        typeof (line as CartLine).name === "string" &&
        typeof (line as CartLine).price === "number" &&
        typeof (line as CartLine).quantity === "number",
    );
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [ready, setReady] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    setLines(readStored());
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
    } catch {
      // Ignore storage limits or private-mode failures.
    }
  }, [lines, ready]);

  useEffect(() => {
    if (!drawerOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [drawerOpen]);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setDrawerOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawerOpen]);

  const addProduct = useCallback((product: Product, size = "", quantity = 1) => {
    const key = `product:${product.slug}:${size}`;
    setLines((current) => {
      const existing = current.find((line) => line.key === key);
      if (existing) {
        return current.map((line) =>
          line.key === key ? { ...line, quantity: Math.min(10, line.quantity + quantity) } : line,
        );
      }
      return [
        ...current,
        {
          key,
          kind: "product",
          name: product.name,
          price: product.price,
          compareAt: product.compareAt,
          quantity: Math.min(10, quantity),
          productSlug: product.slug,
          size,
          garment: product.garment,
          color: product.color,
          sizes: product.sizes,
        },
      ];
    });
    setDrawerOpen(true);
  }, []);

  const addExtra = useCallback((name: string, price: number, quantity = 1) => {
    const key = `extra:${name}`;
    setLines((current) => {
      const existing = current.find((line) => line.key === key);
      if (existing) {
        return current.map((line) =>
          line.key === key ? { ...line, quantity: Math.min(10, line.quantity + quantity) } : line,
        );
      }
      return [
        ...current,
        {
          key,
          kind: "extra",
          name,
          price,
          compareAt: Math.round(price * 1.5),
          quantity: Math.min(10, quantity),
        },
      ];
    });
    setDrawerOpen(true);
  }, []);

  const setQuantity = useCallback((key: string, quantity: number) => {
    setLines((current) =>
      quantity < 1
        ? current.filter((line) => line.key !== key)
        : current.map((line) =>
            line.key === key ? { ...line, quantity: Math.min(10, Math.trunc(quantity)) } : line,
          ),
    );
  }, []);

  const setSize = useCallback((key: string, size: string) => {
    setLines((current) => current.map((line) => (line.key === key ? { ...line, size } : line)));
  }, []);

  const remove = useCallback((key: string) => {
    setLines((current) => current.filter((line) => line.key !== key));
  }, []);

  const clear = useCallback(() => setLines([]), []);
  const openCart = useCallback(() => setDrawerOpen(true), []);
  const closeCart = useCallback(() => setDrawerOpen(false), []);

  const value = useMemo<CartContextValue>(() => {
    const count = lines.reduce((sum, line) => sum + line.quantity, 0);
    const subtotal = lines.reduce((sum, line) => sum + line.price * line.quantity, 0);
    const savings = lines.reduce(
      (sum, line) => sum + Math.max(0, line.compareAt - line.price) * line.quantity,
      0,
    );
    const deliveryFee = subtotal > 0 ? DELIVERY_FEE : 0;

    return {
      lines,
      ready,
      count,
      subtotal,
      savings,
      deliveryFee,
      total: subtotal + deliveryFee,
      drawerOpen,
      addProduct,
      addExtra,
      setQuantity,
      setSize,
      remove,
      clear,
      openCart,
      closeCart,
    };
  }, [
    lines,
    ready,
    drawerOpen,
    addProduct,
    addExtra,
    setQuantity,
    setSize,
    remove,
    clear,
    openCart,
    closeCart,
  ]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside CartProvider");
  return context;
}
