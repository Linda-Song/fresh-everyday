import { useState } from "react";
import { adminUpdateProduct, type AdminRow } from "../../api";
import { formatPrice } from "../../format";
import { cardCls, errorCls, inputCls } from "./styles";

// Admin table that lists products per farm.
// An admin can filter by farm, and edit the price or show/hide a product.
// The parent passes the rows, the login token, and a callback to reload the data.
type Props = {
  rows: AdminRow[];
  token: string;
  onChanged: () => Promise<void>;
};

// Each row is one product at one farm, so the key combines both ids.
const keyOf = (r: AdminRow) => `${r.productId}-${r.storeId}`;

// Colour the stock number: red when sold out, orange when low.
function stockColor(n: number) {
  if (n === 0) return "text-[#c4221a]";
  if (n < 5) return "text-[#9a5b00]";
  return "text-ink";
}

export default function ProductsTable({ rows, token, onChanged }: Props) {
  // Which farm the filter shows ("all" = no filter).
  const [farm, setFarm] = useState("all");

  // Edit mode: only one row can be edited at a time.
  // `editing` holds that row's key, and price/active hold its draft values.
  const [editing, setEditing] = useState<string | null>(null);
  const [price, setPrice] = useState("");
  const [active, setActive] = useState(true);

  // UI state while saving, and the error message to show.
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Build the farm dropdown from the rows: unique farms, sorted by name.
  const farms = [
    ...new Map(rows.map((r) => [r.storeId, r.storeName])).entries(),
  ].sort((a, b) => a[1].localeCompare(b[1]));

  // Apply the farm filter to decide which rows to display.
  const shown =
    farm === "all" ? rows : rows.filter((r) => String(r.storeId) === farm);

  // Enter edit mode for one row, starting from its current values.
  function startEdit(r: AdminRow) {
    setEditing(keyOf(r));
    setPrice((r.priceCents / 100).toFixed(2));
    setActive(r.isActive);
    setError("");
  }

  // Validate the new price, send it to the API, then reload the list.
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
        priceCents: Math.round(dollars * 100), // dollars → cents
        isActive: active,
      });
      await onChanged();
      setEditing(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save");
    } finally {
      // Always unlock the buttons, whether it worked or not.
      setSaving(false);
    }
  }

  return (
    <section className={`min-w-0 flex-[999_1_620px] ${cardCls}`}>
      {/* Title and the farm filter */}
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

      {/* The table scrolls sideways on small screens */}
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
            {/* Empty state */}
            {shown.length === 0 && (
              <tr>
                <td colSpan={7} className="px-2 py-6 text-center text-muted">
                  No products.
                </td>
              </tr>
            )}

            {/* One row per product-at-farm. The editing row shows inputs
                instead of plain text. */}
            {shown.map((r) => {
              const isEditing = editing === keyOf(r);
              return (
                <tr key={keyOf(r)} className="border-b border-[#f0e0d2]">
                  <td className="px-2 py-3 text-muted">{r.sku}</td>
                  <td className="px-2 py-3 font-semibold">{r.name}</td>
                  <td className="px-2 py-3 text-muted">{r.storeName}</td>

                  {/* Price: input while editing, formatted text otherwise */}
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

                  {/* Stock is read-only here; it is changed with "Set stock" */}
                  <td
                    className={`px-2 py-3 font-semibold ${stockColor(r.quantity)}`}
                  >
                    {r.quantity}
                  </td>

                  {/* Status: dropdown while editing, coloured badge otherwise */}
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

                  {/* Actions: Save/Cancel while editing, Edit otherwise */}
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

      {/* Error message (read aloud by screen readers) */}
      {error && (
        <p role="alert" className={`mt-3 ${errorCls}`}>
          {error}
        </p>
      )}
    </section>
  );
}
