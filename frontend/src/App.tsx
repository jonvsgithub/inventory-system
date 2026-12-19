import { useCallback, useEffect, useState } from "react";
import { ApiError } from "./api/client";
import { deleteProduct, getCategories, getProducts, getStats } from "./api/inventoryApi";
import type { Category, Product, SaleResult, Stats } from "./types";
import StatCard from "./components/StatCard";
import AlertBanner from "./components/AlertBanner";
import ProductTable from "./components/ProductTable";
import ProductForm from "./components/ProductForm";
import SellModal from "./components/SellModal";
import ConfirmDialog from "./components/ConfirmDialog";
import Toast from "./components/Toast";

// Only one popup can be open at a time
type ModalState =
  | { kind: "form"; product: Product | null } // null = add, a product = edit
  | { kind: "sell"; product: Product }
  | { kind: "delete"; product: Product }
  | null;

interface ToastState {
  text: string;
  tone: "ok" | "warn";
}

function soldMessage(r: SaleResult): ToastState {
  const base = `Sold ${r.sale.quantity} × ${r.product.name}.`;
  if (!r.low_stock_alert) return { text: base, tone: "ok" };
  const detail =
    r.product.status === "out_of_stock" ? "Now out of stock!" : `Low stock: only ${r.product.quantity} left!`;
  return { text: `${base} ${detail}`, tone: "warn" };
}

export default function App() {
  const [products, setProducts] = useState<Product[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modal, setModal] = useState<ModalState>(null);
  const [toast, setToast] = useState<ToastState | null>(null);

  const load = useCallback(async () => {
    try {
      setError("");
      const [p, s] = await Promise.all([getProducts(search), getStats()]);
      setProducts(p);
      setStats(s);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }, [search]);

  // Reload when the search changes, 300ms after the last keystroke (debounce)
  useEffect(() => {
    const timer = setTimeout(load, 300);
    return () => clearTimeout(timer);
  }, [load]);

  // Categories are needed once, for the form dropdown
  useEffect(() => {
    getCategories()
      .then(setCategories)
      .catch((e) => setError(e instanceof ApiError ? e.message : "Could not load categories"));
  }, []);

  const clearToast = useCallback(() => setToast(null), []);

  // After any change: close the popup, show a message, refresh the data
  async function afterChange(message: ToastState) {
    setModal(null);
    setToast(message);
    await load();
  }

  return (
    <div className="page">
      <header className="top">
        <div>
          <h1>Inventory</h1>
          <p className="muted">Monitor, manage, and update all your product stock in one place</p>
        </div>
        <div className="top-actions">
          <input
            className="search"
            type="search"
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button className="btn primary" onClick={() => setModal({ kind: "form", product: null })}>
            Add Product +
          </button>
        </div>
      </header>

      {error && <div className="banner error">{error}</div>}

      {stats && <AlertBanner alerts={stats.alerts} />}

      <section className="cards">
        <StatCard label="Total Products" value={stats?.total_products} />
        <StatCard label="In Stock" value={stats?.in_stock} />
        <StatCard label="Low Stock" value={stats?.low_stock} tone="warn" />
        <StatCard label="Out of Stock" value={stats?.out_of_stock} tone="bad" />
      </section>

      <section className="panel">
        <h2>Product List</h2>
        {loading ? (
          <p className="muted">Loading...</p>
        ) : products.length === 0 ? (
          <p className="muted">No products found.</p>
        ) : (
          <ProductTable
            products={products}
            onEdit={(p) => setModal({ kind: "form", product: p })}
            onSell={(p) => setModal({ kind: "sell", product: p })}
            onDelete={(p) => setModal({ kind: "delete", product: p })}
          />
        )}
      </section>

      {modal?.kind === "form" && (
        <ProductForm
          product={modal.product}
          categories={categories}
          onSaved={(text) => afterChange({ text, tone: "ok" })}
          onClose={() => setModal(null)}
        />
      )}

      {modal?.kind === "sell" && (
        <SellModal
          product={modal.product}
          onSold={(result) => afterChange(soldMessage(result))}
          onClose={() => setModal(null)}
        />
      )}

      {modal?.kind === "delete" && (
        <ConfirmDialog
          title="Delete product"
          message={`Delete "${modal.product.name}"? This cannot be undone.`}
          confirmLabel="Delete"
          onConfirm={async () => {
            await deleteProduct(modal.product.id);
            await afterChange({ text: "Product deleted", tone: "ok" });
          }}
          onClose={() => setModal(null)}
        />
      )}

      {toast && <Toast text={toast.text} tone={toast.tone} onDone={clearToast} />}
    </div>
  );
}