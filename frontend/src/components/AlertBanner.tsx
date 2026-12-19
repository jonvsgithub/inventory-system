import type { StockAlert } from "../types";

export default function AlertBanner({ alerts }: { alerts: StockAlert[] }) {
  if (alerts.length === 0) return null;

  return (
    <div className="banner warn">
      <strong>Stock alerts ({alerts.length}):</strong>{" "}
      {alerts
        .map((a) =>
          a.quantity === 0
            ? `${a.name} (out of stock)`
            : `${a.name} (${a.quantity} left, min ${a.min_stock})`
        )
        .join(" · ")}
    </div>
  );
}