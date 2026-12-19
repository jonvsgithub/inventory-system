import { useEffect } from "react";

interface Props {
  text: string;
  tone: "ok" | "warn";
  onDone: () => void;
}

export default function Toast({ text, tone, onDone }: Props) {
  useEffect(() => {
    const timer = setTimeout(onDone, 4000);
    return () => clearTimeout(timer);
  }, [text, onDone]);

  return (
    <div className={`toast ${tone}`} role="status">
      {text}
    </div>
  );
}