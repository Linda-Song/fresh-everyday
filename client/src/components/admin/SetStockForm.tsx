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

type Props = {
  rows: AdminRow[];
  token: string;
  onChanged: () => Promise<void>;
};

export default function SetStockForm({ rows, token, onChanged }: Props) {
  const [storeId, setStoreId] = useState("");
  const [productId, setProductId] = useState("");
  const [qty, setQty] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState("");

  const farms = [
    ...new Map(rows.map((r) => [r.storeId, r.storeName])).entries(),
  ].sort((a, b) => a[1].localeCompare(b[1]));
  const products = [
    ...new Map(
      rows.map((r) => [r.productId, `${r.sku} · ${r.name}`]),
    ).entries(),
  ].sort((a, b) => a[1].localeCompare(b[1]));

  const current = rows.find(
    (r) => String(r.storeId) === storeId && String(r.productId) === productId,
  );

  async function handleSubmit(e: SyntheticEvent) {
    e.preventDefault();
    setError("");
    setDone("");

    const quantity = Number(qty);
    if (!storeId || !productId) {
      setError("Please choose a farm and a product");
      return;
    }
    if (qty.trim() === "" || !Number.isInteger(quantity) || quantity < 0) {
      setError("Quantity must be a whole number, 0 or more");
      return;
    }

    setSaving(true);
    try {
      await adminSetStock(token, {
        storeId: Number(storeId),
        productId: Number(productId),
        quantity,
      });
      await onChanged();
      setDone("Stock saved");
      setQty("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save stock");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className={cardCls}>
      <h2 className="mb-1.5 font-heading text-lg">Set stock</h2>
      <p className="mb-3.5 text-[13px] text-muted">
        Farms tell you what they can supply. You type the number here.
      </p>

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

      {error && (
        <p role="alert" className={`mt-3 ${errorCls}`}>
          {error}
        </p>
      )}
      {done && <p className={`mt-3 ${successCls}`}>{done}</p>}
    </form>
  );
}
