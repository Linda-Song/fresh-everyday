import { useState } from "react";
import { adminUpdateProduct, type AdminRow } from "../../api";
import { formatPrice } from "../../format";
import { cardCls, errorCls, inputCls } from "./styles";

type Props = {
  rows: AdminRow[];
  token: string;
  onChanged: () => Promise<void>;
};

const keyOf = (r: AdminRow) => `${r.productId}-${r.storeId}`;

function stockColor(n: number) {
  if (n === 0) return "text-[#c4221a]";
  if (n < 5) return "text-[#9a5b00]";
  return "text-ink";
}

export default function ProductsTable({ rows, token, onChanged }: Props) {
  const [farm, setFarm] = useState("all");
  const [editing, setEditing] = useState<string | null>(null);
  const [price, setPrice] = useState("");
  const [active, setActive] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const farms = [
    ...new Map(rows.map((r) => [r.storeId, r.storeName])).entries(),
  ].sort((a, b) => a[1].localeCompare(b[1]));
  const shown =
    farm === "all" ? rows : rows.filter((r) => String(r.storeId) === farm);

  function startEdit(r: AdminRow) {
    setEditing(keyOf(r));
    setPrice((r.priceCents / 100).toFixed(2));
    setActive(r.isActive);
    setError("");
  }

  async function save(r: AdminRow) {
    const dollars = Number(price);
    if (price.trim() === "" || !Number.isFinite(dollars) || dollars < 0) {
      setError("Price must be a number like 2.50");
      return;
    }
    setSaving(true);
    setError("");
    try {
      await adminUpdateProduct(token, r.productId, {
        priceCents: Math.round(dollars * 100), // 달러 → 센트
        isActive: active,
      });
      await onChanged();
      setEditing(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className={`min-w-0 flex-[999_1_620px] ${cardCls}`}>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-heading text-[22px]">Products</h1>
        <select
          value={farm}
          onChange={(e) => setFarm(e.target.value)}
          aria-label="Filter by farm"
          className={`${inputCls} !w-auto`}
        >
          <option value="all">All farms</option>
          {farms.map(([id, name]) => (
            <option key={id} value={String(id)}>
              {name}
            </option>
          ))}
        </select>
      </div>
      <p className="mb-3 text-sm text-muted">
        Edit price or hide a product. A price change applies to this product at
        every farm. Change stock with “Set stock”.
      </p>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] border-collapse text-sm">
          <thead>
            <tr className="border-b-2 border-[#f0e0d2] text-left text-muted">
              <th className="px-2 py-2.5">SKU</th>
              <th className="px-2 py-2.5">Product</th>
              <th className="px-2 py-2.5">Farm</th>
              <th className="px-2 py-2.5">Price</th>
              <th className="px-2 py-2.5">Stock</th>
              <th className="px-2 py-2.5">Status</th>
              <th className="px-2 py-2.5">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {shown.length === 0 && (
              <tr>
                <td colSpan={7} className="px-2 py-6 text-center text-muted">
                  No products.
                </td>
              </tr>
            )}
            {shown.map((r) => {
              const isEditing = editing === keyOf(r);
              return (
                <tr key={keyOf(r)} className="border-b border-[#f0e0d2]">
                  <td className="px-2 py-3 text-muted">{r.sku}</td>
                  <td className="px-2 py-3 font-semibold">{r.name}</td>
                  <td className="px-2 py-3 text-muted">{r.storeName}</td>
                  <td className="px-2 py-3">
                    {isEditing ? (
                      <input
                        value={price}
                        onChange={(e) => setPrice(e.target.value)}
                        aria-label="Price in dollars"
                        className={`${inputCls} !w-24`}
                      />
                    ) : (
                      formatPrice(r.priceCents)
                    )}
                  </td>
                  <td
                    className={`px-2 py-3 font-semibold ${stockColor(r.quantity)}`}
                  >
                    {r.quantity}
                  </td>
                  <td className="px-2 py-3">
                    {isEditing ? (
                      <select
                        value={active ? "active" : "hidden"}
                        onChange={(e) => setActive(e.target.value === "active")}
                        aria-label="Status"
                        className={`${inputCls} !w-auto`}
                      >
                        <option value="active">Active</option>
                        <option value="hidden">Hidden</option>
                      </select>
                    ) : (
                      <span
                        className={
                          "rounded-2xl px-2.5 py-1 text-xs font-semibold " +
                          (r.isActive
                            ? "bg-[#e3f3e6] text-[#0f6130]"
                            : "bg-[#eceeea] text-muted")
                        }
                      >
                        {r.isActive ? "Active" : "Hidden"}
                      </span>
                    )}
                  </td>
                  <td className="whitespace-nowrap px-2 py-3 text-right">
                    {isEditing ? (
                      <>
                        <button
                          onClick={() => save(r)}
                          disabled={saving}
                          className="mr-2 h-9 cursor-pointer rounded-lg bg-main-dark px-3.5 text-[13px] font-semibold text-white disabled:opacity-60"
                        >
                          {saving ? "Saving…" : "Save"}
                        </button>
                        <button
                          onClick={() => setEditing(null)}
                          className="h-9 cursor-pointer rounded-lg border border-line bg-white px-3.5 text-[13px] font-semibold"
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <button
                        onClick={() => startEdit(r)}
                        className="h-9 cursor-pointer rounded-lg border border-line bg-white px-3.5 text-[13px] font-semibold"
                      >
                        Edit
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {error && (
        <p role="alert" className={`mt-3 ${errorCls}`}>
          {error}
        </p>
      )}
    </section>
  );
}
