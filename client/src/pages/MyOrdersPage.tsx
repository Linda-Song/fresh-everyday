import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ApiError, fetchMyOrders, type Order } from "../api";
import { useAuth } from "../context/AuthContext";
import { formatPrice } from "../format";
import Header from "../components/Header";
import Footer from "../components/Footer";

// "My orders" page: shows the logged-in customer's past orders.
export default function MyOrdersPage() {
  const { token, logout } = useAuth();

  // `orders` is null until the first load finishes (used for the loading state).
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [error, setError] = useState("");

  // Load the customer's orders when the page opens (needs a login token).
  // `cancelled` stops an old request from updating the page after the user
  // has left. If the server says the login has expired (401), log the user out.
  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    setError("");
    fetchMyOrders(token)
      .then((data) => {
        if (!cancelled) setOrders(data);
      })
      .catch((e) => {
        if (cancelled) return;
        if (e instanceof ApiError && e.status === 401) {
          logout();
        } else {
          setError(e.message);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [token]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="min-h-screen bg-cream text-ink">
      <Header />

      <main className="mx-auto max-w-[1100px] px-10 pb-14 pt-8">
        <h1 className="mb-4 font-heading text-[28px] tracking-tight">
          My orders
        </h1>

        {/* The page shows one of five states, in this order:
            1) not logged in, 2) error, 3) still loading,
            4) no orders yet, 5) the list of orders. */}
        {!token ? (
          <div className="rounded-2xl bg-white p-10 text-center shadow-sm">
            <p className="text-muted">Please log in to see your orders.</p>
            <Link
              to="/login"
              className="mt-3 inline-block font-semibold text-main-dark"
            >
              Log in
            </Link>
          </div>
        ) : error ? (
          <p className="text-main-dark">{error}</p>
        ) : orders === null ? (
          <p className="text-muted">Loading…</p>
        ) : orders.length === 0 ? (
          <div className="rounded-2xl bg-white p-10 text-center shadow-sm">
            <p className="text-muted">No orders yet.</p>
            <Link
              to="/"
              className="mt-3 inline-block font-semibold text-main-dark"
            >
              Find a farm
            </Link>
          </div>
        ) : (
          <div className="rounded-2xl bg-white px-6 py-2 shadow-sm">
            {/* One row per order: number, farm and items, date, and total */}
            {orders.map((o) => (
              <div
                key={o.id}
                className="flex flex-wrap items-center gap-x-6 gap-y-1.5 border-b border-[#f0e0d2] py-3.5 last:border-b-0"
              >
                <span className="w-[90px] font-semibold">Order #{o.id}</span>
                <span className="min-w-0 flex-[1_1_220px] text-sm text-muted">
                  <Link
                    to={`/farms/${o.storeId}`}
                    className="font-semibold text-main-dark"
                  >
                    {o.storeName}
                  </Link>
                  : {o.items.map((i) => `${i.name} x${i.quantity}`).join(", ")}
                </span>
                <span className="text-sm text-muted">
                  {new Date(o.createdAt).toLocaleDateString("en-AU", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </span>
                <span className="w-[70px] text-right font-bold">
                  {formatPrice(o.totalCents)}
                </span>
              </div>
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
