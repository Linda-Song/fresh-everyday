import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ApiError, fetchMyOrders, type Order } from "../api";
import { useAuth } from "../context/AuthContext";
import { formatPrice } from "../format";
import Header from "../components/Header";
import Footer from "../components/Footer";

export default function MyOrdersPage() {
  const { token, logout } = useAuth();
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [error, setError] = useState("");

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
