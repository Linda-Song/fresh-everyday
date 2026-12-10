import { useState, type SyntheticEvent } from "react";
import { adminSetStock, type AdminRow } from "../../api";
import {
  cardCls,
  errorCls,
  inputCls,
  labelCls,
  outlineBtnCls,
  successCls,
} from "./styles";

// Admin form to set the stock quantity of one product at one farm.
// The parent passes the table rows (used to build the dropdowns),
// the login token, and a callback to reload the data after saving.
type Props = {
  rows: AdminRow[];
  token: string;
  onChanged: () => Promise<void>;
};

export default function SetStockForm({ rows, token, onChanged }: Props) {
  // Form fields are kept as strings because inputs always give text.
  const [storeId, setStoreId] = useState("");
  const [productId, setProductId] = useState("");
  const [qty, setQty] = useState("");

  // UI state: button lock while saving, and messages for the admin.
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState("");

  // Build the dropdown options from the rows: unique farms and unique
  // products, each sorted by name.
  const farms = [
    ...new Map(rows.map((r) => [r.storeId, r.storeName])).entries(),
  ].sort((a, b) => a[1].localeCompare(b[1]));
  const products = [
    ...new Map(
      rows.map((r) => [r.productId, `${r.sku} · ${r.name}`]),
    ).entries(),
  ].sort((a, b) => a[1].localeCompare(b[1]));

  // Find the row for the chosen farm + product, so we can show its current stock.
  const current = rows.find(
    (r) => String(r.storeId) === storeId && String(r.productId) === productId,
  );

  async function handleSubmit(e: SyntheticEvent) {
    e.preventDefault();
    setError("");
    setDone("");

    // Step 1: validate in the browser first, so obvious mistakes
    // never reach the server.
    const quantity = Number(qty);
    if (!storeId || !productId) {
      setError("Please choose a farm and a product");
      return;
    }
    if (qty.trim() === "" || !Number.isInteger(quantity) || quantity < 0) {
      setError("Quantity must be a whole number, 0 or more");
      return;
    }

    // Step 2: send the new quantity to the API.
    setSaving(true);
    try {
      await adminSetStock(token, {
        storeId: Number(storeId),
        productId: Number(productId),
        quantity,
      });

      // Step 3: on success, reload the list and show a message.
      await onChanged();
      setDone("Stock saved");
      setQty("");
    } catch (err) {
      // Show the server's error message if there is one.
      setError(err instanceof Error ? err.message : "Could not save stock");
    } finally {
      // Always unlock the button, whether it worked or not.
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className={cardCls}>
      <h2 className="mb-1.5 font-heading text-lg">Set stock</h2>
      <p className="mb-3.5 text-[13px] text-muted">
        Farms tell you what they can supply. You type the number here.
      </p>

      {/* Step 1: choose the farm */}
      <label htmlFor="ss-farm" className={labelCls}>
        Farm
      </label>
      <select
        id="ss-farm"
        value={storeId}
        onChange={(e) => setStoreId(e.target.value)}
        className={`${inputCls} mb-3`}
      >
        <option value="">Choose a farm…</option>
        {farms.map(([id, name]) => (
          <option key={id} value={String(id)}>
            {name}
          </option>
        ))}
      </select>

      {/* Step 2: choose the product */}
      <label htmlFor="ss-product" className={labelCls}>
        Product
      </label>
      <select
        id="ss-product"
        value={productId}
        onChange={(e) => setProductId(e.target.value)}
        className={`${inputCls} mb-3`}
      >
        <option value="">Choose a product…</option>
        {products.map(([id, label]) => (
          <option key={id} value={String(id)}>
            {label}
          </option>
        ))}
      </select>

      {/* Step 3: type the new quantity (the current one is shown as a hint) */}
      <label htmlFor="ss-qty" className={labelCls}>
        New quantity
        {current && (
          <span className="ml-2 font-normal text-muted">
            (now {current.quantity})
          </span>
        )}
      </label>
      <input
        id="ss-qty"
        value={qty}
        onChange={(e) => setQty(e.target.value)}
        placeholder="7"
        className={`${inputCls} mb-4`}
      />

      <button type="submit" disabled={saving} className={outlineBtnCls}>
        {saving ? "Saving…" : "Save stock"}
      </button>

      {/* Feedback messages: error (read aloud by screen readers) or success */}
      {error && (
        <p role="alert" className={`mt-3 ${errorCls}`}>
          {error}
        </p>
      )}
      {done && <p className={`mt-3 ${successCls}`}>{done}</p>}
    </form>
  );
}
