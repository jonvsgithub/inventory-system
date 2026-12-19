import { useState, type ChangeEvent, type FormEvent, type ReactNode } from "react";
import Modal from "./Modal";
import { ApiError } from "../api/client";
import { createProduct, updateProduct, uploadImage } from "../api/inventoryApi";
import type { Category, Product } from "../types";

interface Props {
  product: Product | null;
  categories: Category[];
  onSaved: (message: string) => void;
  onClose: () => void;
}

interface FormValues {
  name: string;
  price: string;
  quantity: string;
  min_stock: string;
  category_id: string;
}

type FormErrors = Partial<Record<keyof FormValues | "image", string>>;

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_SIZE = 2 * 1024 * 1024; // 2 MB

// Same rules as the backend. The backend is the real lock, this is the friendly sign.
function validate(v: FormValues): FormErrors {
  const e: FormErrors = {};

  const name = v.name.trim();
  if (!name) e.name = "Name is required";
  else if (name.length > 150) e.name = "Name must be 150 characters or less";

  const price = Number(v.price);
  if (v.price === "" || !Number.isFinite(price) || price < 0) e.price = "Price must be 0 or more";

  const quantity = Number(v.quantity);
  if (v.quantity === "" || !Number.isInteger(quantity) || quantity < 0)
    e.quantity = "Quantity must be a whole number, 0 or more";

  const minStock = Number(v.min_stock);
  if (v.min_stock === "" || !Number.isInteger(minStock) || minStock < 0)
    e.min_stock = "Minimum stock must be a whole number, 0 or more";

  if (!v.category_id) e.category_id = "Please choose a category";

  return e;
}

function Field({
  label,
  error,
  full,
  children,
}: {
  label: string;
  error?: string;
  full?: boolean;
  children: ReactNode;
}) {
  return (
    <label className={`field ${full ? "full" : ""}`}>
      <span>{label}</span>
      {children}
      {error && <small className="field-error">{error}</small>}
    </label>
  );
}

export default function ProductForm({ product, categories, onSaved, onClose }: Props) {
  const [values, setValues] = useState<FormValues>({
    name: product?.name ?? "",
    price: product ? String(product.price) : "",
    quantity: product ? String(product.quantity) : "",
    min_stock: product ? String(product.min_stock) : "10",
    category_id: product ? String(product.category_id) : "",
  });
  const [imageUrl, setImageUrl] = useState<string | null>(product?.image_url ?? null);
  const [errors, setErrors] = useState<FormErrors>({});
  const [serverError, setServerError] = useState("");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  function handleChange(e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
    setValues({ ...values, [e.target.name]: e.target.value });
  }

  async function handleFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = ""; // lets the user pick the same file again later
    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      setErrors((prev) => ({ ...prev, image: "Only JPG, PNG or WebP images are allowed" }));
      return;
    }
    if (file.size > MAX_SIZE) {
      setErrors((prev) => ({ ...prev, image: "Image is too big (max 2 MB)" }));
      return;
    }

    setErrors((prev) => ({ ...prev, image: undefined }));
    setUploading(true);
    try {
      setImageUrl(await uploadImage(file));
    } catch (err) {
      setErrors((prev) => ({
        ...prev,
        image: err instanceof ApiError ? err.message : "Upload failed",
      }));
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();

    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    const payload = {
      name: values.name.trim(),
      price: Number(values.price),
      quantity: Number(values.quantity),
      min_stock: Number(values.min_stock),
      category_id: Number(values.category_id),
      image_url: imageUrl,
    };

    setSaving(true);
    setServerError("");
    try {
      if (product) await updateProduct(product.id, payload);
      else await createProduct(payload);
      onSaved(product ? "Product updated" : "Product added");
    } catch (err) {
      if (err instanceof ApiError) {
        setServerError(err.message);
        if (err.errors) setErrors(err.errors as FormErrors);
      } else {
        setServerError("Something went wrong");
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal title={product ? "Edit Product" : "Add Product"} onClose={onClose}>
      <form onSubmit={handleSubmit} noValidate>
        {serverError && <div className="banner error">{serverError}</div>}

        <div className="form-grid">
          <Field label="Product name" error={errors.name} full>
            <input
              name="name"
              value={values.name}
              onChange={handleChange}
              className={errors.name ? "invalid" : ""}
              placeholder="e.g. Nike ZoomX"
            />
          </Field>

          <Field label="Category" error={errors.category_id} full>
            <select
              name="category_id"
              value={values.category_id}
              onChange={handleChange}
              className={errors.category_id ? "invalid" : ""}
            >
              <option value="">Choose a category</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Price ($)" error={errors.price}>
            <input
              name="price"
              type="number"
              min="0"
              step="0.01"
              value={values.price}
              onChange={handleChange}
              className={errors.price ? "invalid" : ""}
            />
          </Field>

          <Field label="Quantity in stock" error={errors.quantity}>
            <input
              name="quantity"
              type="number"
              min="0"
              step="1"
              value={values.quantity}
              onChange={handleChange}
              className={errors.quantity ? "invalid" : ""}
            />
          </Field>

          <Field label="Minimum stock (alert level)" error={errors.min_stock} full>
            <input
              name="min_stock"
              type="number"
              min="0"
              step="1"
              value={values.min_stock}
              onChange={handleChange}
              className={errors.min_stock ? "invalid" : ""}
            />
          </Field>
        </div>

        <div className="image-block">
          <span className="label-text">Product image (optional)</span>
          <div className="image-row">
            {imageUrl ? (
              <img className="preview" src={imageUrl} alt="Preview" />
            ) : (
              <div className="preview empty">No image</div>
            )}
            <div className="image-actions">
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleFile}
                disabled={uploading}
              />
              {uploading && <small className="muted">Uploading...</small>}
              {imageUrl && !uploading && (
                <button type="button" className="btn small ghost" onClick={() => setImageUrl(null)}>
                  Remove image
                </button>
              )}
            </div>
          </div>
          {errors.image && <small className="field-error">{errors.image}</small>}
        </div>

        <div className="modal-foot">
          <button type="button" className="btn ghost" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn primary" disabled={saving || uploading}>
            {saving ? "Saving..." : product ? "Save changes" : "Add product"}
          </button>
        </div>
      </form>
    </Modal>
  );
}