import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { formatPrice } from "../format";
import Header from "../components/Header";
import Footer from "../components/Footer";

export default function CartPage() {
  const {
    farmId,
    farmName,
    items,
    totalCents,
    setQuantity,
    removeItem,
    clear,
  } = useCart();

  return (
    <div className="min-h-screen bg-cream text-ink">
      <Header />

      <main className="mx-auto max-w-[900px] px-10 py-6">
        <h1 className="font-heading text-[28px]">Your cart</h1>

        {items.length === 0 ? (
          <div className="mt-6 rounded-2xl border-2 border-line bg-white p-8 text-center">
            <p className="text-muted">Your cart is empty.</p>
            <Link
              to="/"
              className="mt-3 inline-block font-semibold text-main-dark"
            >
              Find a farm
            </Link>
          </div>
        ) : (
          <>
            <p className="mt-1 text-muted">
              From{" "}
              <Link
                to={`/farms/${farmId}`}
                className="font-semibold text-main-dark"
              >
                {farmName}
              </Link>
            </p>

            <div className="mt-5 flex flex-col gap-3">
              {items.map((i) => (
                <div
                  key={i.productId}
                  className="flex flex-wrap items-center gap-4 rounded-2xl border-2 border-line bg-white p-4"
                >
                  <div className="min-w-0 flex-1">
                    <div className="font-bold">{i.name}</div>
                    <div className="text-sm text-muted">
                      {formatPrice(i.priceCents)} each
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setQuantity(i.productId, i.quantity - 1)}
                      aria-label={`Decrease ${i.name}`}
                      className="h-9 w-9 cursor-pointer rounded-full border border-line bg-white text-lg"
                    >
                      −
                    </button>
                    <span className="w-6 text-center font-bold">
                      {i.quantity}
                    </span>
                    <button
                      onClick={() => setQuantity(i.productId, i.quantity + 1)}
                      disabled={i.quantity >= i.stock}
                      aria-label={`Increase ${i.name}`}
                      className="h-9 w-9 cursor-pointer rounded-full border border-line bg-white text-lg disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      +
                    </button>
                  </div>

                  <div className="w-20 text-right font-bold">
                    {formatPrice(i.quantity * i.priceCents)}
                  </div>

                  <button
                    onClick={() => removeItem(i.productId)}
                    className="cursor-pointer text-sm font-semibold text-main-dark"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>

            <div className="mt-5 flex items-center justify-between rounded-2xl bg-white p-4">
              <span className="text-lg font-bold">Total</span>
              <span className="text-2xl font-bold">
                {formatPrice(totalCents)}
              </span>
            </div>

            <p className="mt-3 text-[13px] text-muted">
              One order = one farm. To buy from another farm, place a separate
              order.
            </p>

            <button
              onClick={clear}
              className="mt-4 cursor-pointer text-sm font-semibold text-muted underline"
            >
              Empty cart
            </button>
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}
