import { useState, type FormEvent } from "react";
import Modal from "./Modal";
import { ApiError } from "../api/client";
import { sellProduct } from "../api/inventoryApi";
import type { Product, SaleResult } from "../types";

interface Props {
  product: Product;
  onSold: (result: SaleResult) => void;
  onClose: () => void;
}

export default function SellModal({ product, onSold, onClose }: Props) {
  const [qty, setQty] = useState("1");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();

    const n = Number(qty);
    if (qty === "" || !Number.isInteger(n) || n < 1) {
      setError("Quantity must be a whole number, 1 or more");
      return;
    }
    if (n > product.quantity) {
      setError(`Not enough stock. Only ${product.quantity} available.`);
      return;
    }

    setSaving(true);
    setError("");
    try {
      onSold(await sellProduct(product.id, n));
    } catch (err) {
      // The backend can still refuse (for example if someone else sold the last pairs)
      setError(err instanceof ApiError ? err.message : "Something went wrong");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal title={`Sell: ${product.name}`} onClose={onClose}>
      <form onSubmit={handleSubmit} noValidate>
        <p className="muted">
          Available now: <strong>{product.quantity}</strong>
        </p>

        {error && <div className="banner error">{error}</div>}

        <label className="field">
          <span>How many are sold?</span>
          <input
            type="number"
            min="1"
            max={product.quantity}
            step="1"
            value={qty}
            onChange={(e) => setQty(e.target.value)}
            className={error ? "invalid" : ""}
            autoFocus
          />
        </label>

        <div className="modal-foot">
          <button type="button" className="btn ghost" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn primary" disabled={saving}>
            {saving ? "Selling..." : "Confirm sale"}
          </button>
        </div>
      </form>
    </Modal>
  );
}