interface Props {
  label: string;
  value?: number;
  tone?: "warn" | "bad";
}

export default function StatCard({ label, value, tone }: Props) {
  return (
    <div className={`card ${tone ?? ""}`}>
      <span className="muted">{label}</span>
      <strong>{value ?? "–"}</strong>
    </div>
  );
}