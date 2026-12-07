import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

export type CartItem = {
  productId: number;
  name: string;
  priceCents: number;
  quantity: number;
  stock: number;
};

type CartState = {
  farmId: number | null;
  farmName: string;
  items: CartItem[];
};

const EMPTY: CartState = { farmId: null, farmName: "", items: [] };
const KEY = "fresh-everyday-cart";

function load(): CartState {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as CartState) : EMPTY;
  } catch {
    return EMPTY;
  }
}

type CartContextValue = CartState & {
  count: number;
  totalCents: number;
  addItem: (
    farm: { id: number; name: string },
    item: Omit<CartItem, "quantity">,
  ) => void;
  setQuantity: (productId: number, quantity: number) => void;
  removeItem: (productId: number) => void;
  clear: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartState>(load);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(cart));
    } catch {}
  }, [cart]);

  function addItem(
    farm: { id: number; name: string },
    item: Omit<CartItem, "quantity">,
  ) {
    let base = cart;

    if (
      cart.farmId !== null &&
      cart.farmId !== farm.id &&
      cart.items.length > 0
    ) {
      const ok = window.confirm(
        `Your cart has items from ${cart.farmName}. ` +
          `One order can only contain one farm. Start a new cart with ${farm.name}?`,
      );
      if (!ok) return;
      base = EMPTY;
    }

    const existing = base.items.find((i) => i.productId === item.productId);
    const items = existing
      ? base.items.map((i) =>
          i.productId === item.productId
            ? { ...i, quantity: Math.min(i.quantity + 1, i.stock) } // 재고 한도
            : i,
        )
      : [...base.items, { ...item, quantity: 1 }];

    setCart({ farmId: farm.id, farmName: farm.name, items });
  }

  function setQuantity(productId: number, quantity: number) {
    setCart((prev) => {
      const items = prev.items
        .map((i) =>
          i.productId === productId
            ? { ...i, quantity: Math.min(quantity, i.stock) }
            : i,
        )
        .filter((i) => i.quantity > 0);
      return items.length > 0 ? { ...prev, items } : EMPTY;
    });
  }

  function removeItem(productId: number) {
    setQuantity(productId, 0);
  }

  function clear() {
    setCart(EMPTY);
  }

  const count = cart.items.reduce((sum, i) => sum + i.quantity, 0);
  const totalCents = cart.items.reduce(
    (sum, i) => sum + i.quantity * i.priceCents,
    0,
  );

  return (
    <CartContext.Provider
      value={{
        ...cart,
        count,
        totalCents,
        addItem,
        setQuantity,
        removeItem,
        clear,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
}
