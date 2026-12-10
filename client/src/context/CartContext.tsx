import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

// Shopping cart state shared by the whole app (React Context).
// Any component can call useCart() to read the cart or change it.

// One line in the cart. `stock` is kept so the quantity can never go
// above what the farm has.
export type CartItem = {
  productId: number;
  name: string;
  priceCents: number;
  quantity: number;
  stock: number;
};

// The cart belongs to ONE farm, because one order can only contain one farm.
type CartState = {
  farmId: number | null;
  farmName: string;
  items: CartItem[];
};

const EMPTY: CartState = { farmId: null, farmName: "", items: [] };
const KEY = "fresh-everyday-cart";

// Restore the saved cart from the browser, so a page refresh does not
// empty it. If nothing is saved (or it is broken), start with an empty cart.
function load(): CartState {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as CartState) : EMPTY;
  } catch {
    return EMPTY;
  }
}

// What components get from useCart(): the cart, two totals, and the actions.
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

// Wrap the app with this provider (once, near the top) to share the cart.
export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartState>(load);

  // Save the cart to the browser every time it changes.
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(cart));
    } catch {}
  }, [cart]);

  // Add one unit of a product.
  function addItem(
    farm: { id: number; name: string },
    item: Omit<CartItem, "quantity">,
  ) {
    let base = cart;

    // Rule: one cart = one farm. If the cart has items from another farm,
    // ask before replacing it.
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

    // If the product is already in the cart, add one more (up to the stock);
    // otherwise add it as a new line with quantity 1.
    const existing = base.items.find((i) => i.productId === item.productId);
    const items = existing
      ? base.items.map((i) =>
          i.productId === item.productId
            ? { ...i, quantity: Math.min(i.quantity + 1, i.stock) } // stock limit
            : i,
        )
      : [...base.items, { ...item, quantity: 1 }];

    setCart({ farmId: farm.id, farmName: farm.name, items });
  }

  // Set the quantity of a product. It is capped at the stock, and a line
  // with quantity 0 is removed. If no lines are left, the cart is reset.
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

  // Removing a product is the same as setting its quantity to 0.
  function removeItem(productId: number) {
    setQuantity(productId, 0);
  }

  function clear() {
    setCart(EMPTY);
  }

  // Totals are calculated from the items each time, so they never go out of sync.
  // `count` is the number shown on the header's Cart button.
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

// Hook for components to read the cart and its actions.
// It throws a clear error if used outside <CartProvider>.
// eslint-disable-next-line react-refresh/only-export-components
export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
}
