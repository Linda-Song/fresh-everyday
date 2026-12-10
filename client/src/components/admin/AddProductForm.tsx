import { useState, type SyntheticEvent } from "react";
import { adminCreateProduct, type Category } from "../../api";
import {
  cardCls,
  errorCls,
  inputCls,
  labelCls,
  primaryBtnCls,
  successCls,
} from "./styles";

// Admin form for creating a new product.
// The parent passes the login token, the category list, and a callback
// to refresh the product list after a product is added.
type Props = {
  token: string;
  categories: Category[];
  onChanged: () => Promise<void>;
};

export default function AddProductForm({
  token,
  categories,
  onChanged,
}: Props) {
  // Form fields are kept as strings because inputs always give text.
  // They are converted to numbers only when the form is submitted.
  const [sku, setSku] = useState("");
  const [name, setName] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("0");

  // UI state: button lock while saving, and messages for the admin.
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState("");

  async function handleSubmit(e: SyntheticEvent) {
    e.preventDefault();
    setError("");
    setDone("");

    // Step 1: validate the input in the browser first,
    // so obvious mistakes never reach the server.
    const dollars = Number(price);
    const initialStock = Number(stock);
    if (!sku.trim() || !name.trim()) {
      setError("SKU and name are required");
      return;
    }
    if (!categoryId) {
      setError("Please choose a category");
      return;
    }
    if (price.trim() === "" || !Number.isFinite(dollars) || dollars < 0) {
      setError("Price must be a number like 2.50");
      return;
    }
    if (!Number.isInteger(initialStock) || initialStock < 0) {
      setError("Starting stock must be a whole number, 0 or more");
      return;
    }

    // Step 2: send the data to the API.
    // Price is converted from dollars to cents to avoid decimal errors.
    setSaving(true);
    try {
      await adminCreateProduct(token, {
        sku: sku.trim(),
        name: name.trim(),
        categoryId: Number(categoryId),
        priceCents: Math.round(dollars * 100),
        initialStock,
      });

      // Step 3: on success, refresh the list, show a message, and reset the form.
      await onChanged();
      setDone(`Added ${sku.trim()}`);
      setSku("");
      setName("");
      setPrice("");
      setStock("0");
    } catch (err) {
      // Show the server's error message if there is one.
      setError(err instanceof Error ? err.message : "Could not add product");
    } finally {
      // Always unlock the button, whether it worked or not.
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className={cardCls}>
      <h2 className="mb-4 font-heading text-lg">Add a product</h2>

      {/* Text fields: SKU and name */}
      <label htmlFor="ap-sku" className={labelCls}>
        SKU
      </label>
      <input
        id="ap-sku"
        value={sku}
        onChange={(e) => setSku(e.target.value)}
        placeholder="APL-2KG"
        className={`${inputCls} mb-3`}
      />

      <label htmlFor="ap-name" className={labelCls}>
        Name
      </label>
      <input
        id="ap-name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Fuji Apples 2kg"
        className={`${inputCls} mb-3`}
      />

      {/* Category (from the API list) and price, side by side */}
      <div className="mb-3 grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="ap-cat" className={labelCls}>
            Category
          </label>
          <select
            id="ap-cat"
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className={inputCls}
          >
            <option value="">Choose…</option>
            {categories.map((c) => (
              <option key={c.id} value={String(c.id)}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="ap-price" className={labelCls}>
            Price ($)
          </label>
          <input
            id="ap-price"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder="2.50"
            className={inputCls}
          />
        </div>
      </div>

      {/* Starting stock applies to every farm; per-farm changes happen elsewhere */}
      <label htmlFor="ap-stock" className={labelCls}>
        Starting stock (for every farm)
      </label>
      <input
        id="ap-stock"
        value={stock}
        onChange={(e) => setStock(e.target.value)}
        className={`${inputCls} mb-1`}
      />
      <p className="mb-4 text-xs text-muted">
        Use “Set stock” afterwards to change the number for one farm.
      </p>

      <button type="submit" disabled={saving} className={primaryBtnCls}>
        {saving ? "Adding…" : "Add product"}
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
