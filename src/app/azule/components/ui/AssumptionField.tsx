import { AlertTriangle, CheckCircle2, MinusCircle } from "lucide-react";
import type { AssumptionStatus } from "../../types";

const STATUS_META: Record<AssumptionStatus, { label: string; cls: string; Icon: typeof AlertTriangle }> = {
  confirme:  { label: "Confirmé",  cls: "badge-c", Icon: CheckCircle2 },
  estime:    { label: "Estimé",    cls: "badge-e", Icon: MinusCircle },
  a_valider: { label: "À valider", cls: "badge-v", Icon: AlertTriangle },
};

interface Props {
  label: string;
  value: number | string;
  unit?: string;
  status?: AssumptionStatus;
  min?: number;
  max?: number;
  onChange: (v: number | string) => void;
  type?: "number" | "text" | "select";
  options?: Array<{ value: string; label: string }>;
}

export function AssumptionField({
  label, value, unit, status = "estime", min, max, onChange, type = "number", options,
}: Props) {
  const numeric = typeof value === "number" ? value : Number(value);
  const outOfRange = type === "number" && (min !== undefined || max !== undefined)
    && (numeric < (min ?? -Infinity) || numeric > (max ?? Infinity));
  const meta = STATUS_META[status];

  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center justify-between gap-2">
        <label className="text-xs font-medium text-[var(--color-azule-text)]">{label}</label>
        <span className={"text-[10px] px-1.5 py-0.5 rounded flex items-center gap-1 " + meta.cls}>
          <meta.Icon className="w-2.5 h-2.5" />
          {meta.label}
        </span>
      </div>
      <div className={"flex items-center border rounded overflow-hidden bg-white " +
        (outOfRange ? "border-[var(--color-azule-warning)] ring-1 ring-[var(--color-azule-warning)]/30" : "border-[var(--color-azule-border)]")}>
        {type === "select" ? (
          <select
            value={String(value)}
            onChange={(e) => onChange(e.target.value)}
            className="flex-1 px-2 py-1.5 text-sm bg-transparent focus:outline-none"
          >
            {options?.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        ) : (
          <input
            type={type}
            value={String(value)}
            onChange={(e) => onChange(type === "number" ? Number(e.target.value) : e.target.value)}
            className="flex-1 px-2 py-1.5 text-sm bg-transparent focus:outline-none"
          />
        )}
        {unit && <span className="px-2 text-xs text-[var(--color-azule-muted)] border-l border-[var(--color-azule-border)]">{unit}</span>}
      </div>
      {outOfRange && (
        <span className="text-[10px] text-[var(--color-azule-warning)]">
          Hors plage [{min?.toLocaleString("fr-FR") ?? "—"} – {max?.toLocaleString("fr-FR") ?? "—"}]
        </span>
      )}
    </div>
  );
}
