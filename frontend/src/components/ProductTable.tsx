import type { Product } from "../types";
import { money, STATUS_LABEL } from "../utils/format";

interface Props {
  products: Product[];
  onEdit: (p: Product) => void;
  onSell: (p: Product) => void;
  onDelete: (p: Product) => void;
}

export default function ProductTable({ products, onEdit, onSell, onDelete }: Props) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>#</th>
            <th>Product</th>
            <th>Category</th>
            <th>Stock</th>
            <th>Min. Stock</th>
            <th>Price</th>
            <th>Sales</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {products.map((p, i) => (
            <tr key={p.id}>
              <td>{i + 1}</td>
              <td className="strong">
                <div className="product-cell">
                  {p.image_url ? (
                    <img className="thumb" src={p.image_url} alt={p.name} />
                  ) : (
                    <div className="thumb empty">{p.name.charAt(0)}</div>
                  )}
                  <span>{p.name}</span>
                </div>
              </td>
              <td>{p.category}</td>
              <td>{p.quantity}</td>
              <td>{p.min_stock}</td>
              <td>{money(p.price)}</td>
              <td>{money(p.sales_total)}</td>
              <td>
                <span className={`pill ${p.status}`}>{STATUS_LABEL[p.status]}</span>
              </td>
              <td>
                <div className="actions">
                  <button
                    className="btn small primary"
                    disabled={p.quantity === 0}
                    onClick={() => onSell(p)}
                  >
                    Sell
                  </button>
                  <button className="btn small ghost" onClick={() => onEdit(p)}>
                    Edit
                  </button>
                  <button className="btn small danger" onClick={() => onDelete(p)}>
                    Delete
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}