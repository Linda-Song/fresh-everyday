import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  adminFetchCategories,
  adminFetchInventory,
  ApiError,
  type AdminRow,
  type Category,
} from "../api";
import { useAuth } from "../context/AuthContext";
import ProductsTable from "../components/admin/ProductsTable";
import AddProductForm from "../components/admin/AddProductForm";
import SetStockForm from "../components/admin/SetStockForm";

export default function AdminPage() {
  const { token, user, logout } = useAuth();
  const isAdmin = user?.role === "admin";

  const [rows, setRows] = useState<AdminRow[] | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [error, setError] = useState("");

  const reload = useCallback(async () => {
    if (!token) return;
    try {
      const [r, c] = await Promise.all([
        adminFetchInventory(token),
        adminFetchCategories(token),
      ]);
      setRows(r);
      setCategories(c);
      setError("");
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) {
        logout();
      } else {
        setError(e instanceof Error ? e.message : "Could not load data");
      }
    }
  }, [token]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (isAdmin) reload();
  }, [isAdmin, reload]);

  return (
    <div className="min-h-screen bg-cream text-ink">
      <header className="flex items-center justify-between bg-main px-10 py-3.5 text-white">
        <Link
          to="/"
          className="text-[22px] font-bold tracking-tight text-mustard"
        >
          Fresh Everyday <span className="font-medium opacity-80">Admin</span>
        </Link>
        <span className="text-sm">{user?.email}</span>
      </header>
      <svg
        viewBox="0 0 1440 40"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="block h-[30px] w-full"
      >
        <path
          d="M0,0 L1440,0 L1440,14 C1200,40 960,40 720,22 C480,4 240,4 0,24 Z"
          fill="#e0592a"
        />
      </svg>

      <main className="mx-auto flex max-w-[1200px] flex-wrap items-start gap-6 px-10 pb-14 pt-8">
        {!token || !user ? (
          <div className="w-full rounded-2xl bg-white p-10 text-center shadow-sm">
            <p className="text-muted">Please log in to continue.</p>
            <Link
              to="/login"
              className="mt-3 inline-block font-semibold text-main-dark"
            >
              Log in
            </Link>
          </div>
        ) : !isAdmin ? (
          <div className="w-full rounded-2xl bg-white p-10 text-center shadow-sm">
            <p className="text-muted">Admins only.</p>
            <Link
              to="/"
              className="mt-3 inline-block font-semibold text-main-dark"
            >
              Back to the map
            </Link>
          </div>
        ) : error ? (
          <p className="text-main-dark">{error}</p>
        ) : rows === null ? (
          <p className="text-muted">Loading…</p>
        ) : (
          <>
            <ProductsTable rows={rows} token={token} onChanged={reload} />
            <aside className="flex flex-[1_1_320px] flex-col gap-6">
              <AddProductForm
                token={token}
                categories={categories}
                onChanged={reload}
              />
              <SetStockForm rows={rows} token={token} onChanged={reload} />
            </aside>
          </>
        )}
      </main>
    </div>
  );
}
