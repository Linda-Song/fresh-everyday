import { useState } from "react";
import { Link } from "react-router-dom";
import { ApiError, placeOrder } from "../api";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { formatPrice } from "../format";
import Header from "../components/Header";
import Footer from "../components/Footer";

// "Farm Fresh Eggs 12pk" → "FF"
// Makes the two-letter badge shown next to each cart item.
function initials(name: string) {
  return name
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
}

// Cart page: shows the items, lets the customer change quantities,
// and places the order. The cart data comes from CartContext
// and the login token from AuthContext.
export default function CartPage() {
  const { farmId, farmName, items, count, totalCents, setQuantity, clear } =
    useCart();
  const { token, logout } = useAuth();

  // UI state: button lock while sending, an error message,
  // and whether the order has just been placed.
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [placed, setPlaced] = useState(false);

  // Send the order to the API, then empty the cart and show the thank-you
  // screen. If the server says the login has expired (401), log the user out.
  async function handlePlaceOrder() {
    if (!token || farmId === null) return;
    setError("");
    setLoading(true);
    try {
      await placeOrder(
        token,
        farmId,
        items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
      );
      clear();
      setPlaced(true);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        logout();
        setError("Your session has expired. Please log in again.");
      } else {
        setError(err instanceof Error ? err.message : "Could not place order");
      }
    } finally {
      // Always unlock the button, whether it worked or not.
      setLoading(false);
    }
  }

  // Screen 1: the "Order placed" thank-you page, shown right after success.
  if (placed) {
    return (
      <div className="min-h-screen bg-cream text-ink">
        <Header />
        <main className="mx-auto max-w-[1100px] px-10 pb-14 pt-8">
          <div className="rounded-2xl bg-white p-10 text-center shadow-sm">
            <h1 className="font-heading text-[28px]">Order placed 🎉</h1>
            <p className="mt-2 text-muted">
              Thank you! Your order has been received.
            </p>
            <div className="mt-5 flex justify-center gap-6">
              <Link to="/orders" className="font-semibold text-main-dark">
                View my orders
              </Link>
              <Link to="/" className="font-semibold text-main-dark">
                Back to the map
              </Link>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  // Screen 2: the cart itself.
  return (
    <div className="min-h-screen bg-cream text-ink">
      <Header />

      <main className="mx-auto max-w-[1100px] px-10 pb-14 pt-8">
        <h1 className="mb-5 font-heading text-[28px] tracking-tight">
          Your cart
        </h1>

        {/* Empty cart message, or the two-column cart */}
        {items.length === 0 ? (
          <div className="rounded-2xl bg-white p-10 text-center shadow-sm">
            <p className="text-muted">Your cart is empty.</p>
            <Link
              to="/"
              className="mt-3 inline-block font-semibold text-main-dark"
            >
              Find a farm
            </Link>
          </div>
        ) : (
          <div className="flex flex-wrap items-start gap-6">
            {/* left: items */}
            <section className="min-w-0 flex-[999_1_560px] rounded-2xl bg-white px-6 py-2 shadow-sm">
              {/* One row per cart item: badge, name and unit price,
                  quantity buttons, and the line total */}
              {items.map((i) => (
                <div
                  key={i.productId}
                  className="flex flex-wrap items-center gap-x-5 gap-y-3 border-b border-[#f0e0d2] py-[18px]"
                >
                  <div className="flex h-16 w-16 items-center justify-center rounded-lg bg-[#fdf3d3] text-lg font-bold text-[#7a5f0a]">
                    {initials(i.name)}
                  </div>

                  <div className="min-w-0 flex-[1_1_180px]">
                    <div className="font-semibold">{i.name}</div>
                    <div className="text-[13px] text-muted">
                      {formatPrice(i.priceCents)} each
                    </div>
                  </div>

                  {/* "+" is disabled at the stock limit; "−" to 0 removes the item */}
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setQuantity(i.productId, i.quantity - 1)}
                      aria-label={`Decrease ${i.name}`}
                      className="h-11 w-11 cursor-pointer rounded-lg border border-line bg-white text-xl"
                    >
                      −
                    </button>
                    <span className="min-w-7 text-center font-semibold">
                      {i.quantity}
                    </span>
                    <button
                      onClick={() => setQuantity(i.productId, i.quantity + 1)}
                      disabled={i.quantity >= i.stock}
                      aria-label={`Increase ${i.name}`}
                      className="h-11 w-11 cursor-pointer rounded-lg border border-line bg-white text-xl disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      +
                    </button>
                  </div>

                  <div className="w-20 text-right font-bold">
                    {formatPrice(i.quantity * i.priceCents)}
                  </div>
                </div>
              ))}

              <div className="flex items-center justify-between py-4">
                <p className="text-sm text-muted">
                  Sample prices. Delivery fee is not included in this demo.
                </p>
                <button
                  onClick={clear}
                  className="cursor-pointer text-sm font-semibold text-muted underline"
                >
                  Empty cart
                </button>
              </div>
            </section>

            {/* right: order */}
            {/* Order summary: farm, totals, and the order button.
                Guests see a "Log in" link instead of the order button. */}
            <aside className="flex-[1_1_300px] rounded-2xl bg-white p-6 shadow-sm">
              <h2 className="mb-4 font-heading text-xl">Order summary</h2>

              <div className="mb-1 text-sm font-semibold">From farm</div>
              <div className="mb-[18px] text-[15px]">
                <Link
                  to={`/farms/${farmId}`}
                  className="font-semibold text-main-dark"
                >
                  {farmName}
                </Link>
              </div>

              <div className="mb-2 flex justify-between text-[15px]">
                <span>Items ({count})</span>
                <span>{formatPrice(totalCents)}</span>
              </div>
              <div className="mb-5 flex justify-between border-t border-[#f0e0d2] pt-3 text-xl font-bold">
                <span>Total</span>
                <span>{formatPrice(totalCents)}</span>
              </div>

              {token ? (
                <button
                  onClick={handlePlaceOrder}
                  disabled={loading}
                  className="h-[50px] w-full cursor-pointer rounded-full bg-main-dark text-base font-semibold text-white disabled:opacity-60"
                >
                  {loading ? "Placing order…" : "Place order"}
                </button>
              ) : (
                <Link
                  to="/login"
                  className="block h-[50px] w-full rounded-full bg-mustard text-center text-base font-bold leading-[50px] text-ink"
                >
                  Log in to place your order
                </Link>
              )}

              {/* Error message (read aloud by screen readers) */}
              {error && (
                <p
                  role="alert"
                  className="mt-3.5 rounded-lg bg-[#fdecea] px-3 py-2.5 text-[13px] text-[#a2201a]"
                >
                  {error}
                </p>
              )}
            </aside>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
