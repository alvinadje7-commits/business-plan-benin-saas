import type { ReactNode } from "react";
import { formatFCFA } from "../../../../shared/format";

interface Props {
  label: string;
  value: number | string;
  unit?: string;
  hint?: string;
  tone?: "default" | "success" | "warning" | "danger";
  icon?: ReactNode;
}

const TONE: Record<NonNullable<Props["tone"]>, string> = {
  default: "border-[var(--color-azule-border)]",
  success: "border-[var(--color-azule-success)]/40 bg-[var(--color-azule-success)]/5",
  warning: "border-[var(--color-azule-warning)]/40 bg-[var(--color-azule-warning)]/5",
  danger:  "border-[var(--color-azule-danger)]/40 bg-[var(--color-azule-danger)]/5",
};

export function KpiCard({ label, value, unit, hint, tone = "default", icon }: Props) {
  const display = typeof value === "number"
    ? (unit === "FCFA" ? formatFCFA(value) : value.toLocaleString("fr-FR", { maximumFractionDigits: 2 }))
    : value;
  return (
    <div className={"rounded border bg-white p-2.5 lg:p-3 " + TONE[tone]}>
      <div className="flex items-center justify-between text-[11px] text-[var(--color-azule-muted)] uppercase tracking-wide">
        <span>{label}</span>
        {icon}
      </div>
      <div className="mt-1 text-sm lg:text-lg font-semibold text-[var(--color-azule-text)]">
        {display}{unit && unit !== "FCFA" ? " " + unit : ""}
      </div>
      {hint && <div className="text-[10px] text-[var(--color-azule-muted)] mt-0.5">{hint}</div>}
    </div>
  );
}
