import type { ReactNode } from "react";
import { formatFCFA, formatNombreCompta } from "../../../../shared/format";

interface Props {
  label: string;
  value: number | string;
  unit?: string;
  hint?: string;
  tone?: "default" | "success" | "warning" | "danger";
  icon?: ReactNode;
}

const TONE: Record<NonNullable<Props["tone"]>, { accent: string; bg: string }> = {
  default: { accent: "border-l-[var(--color-azule-primary)]",  bg: "bg-white" },
  success: { accent: "border-l-[var(--color-azule-success)]",  bg: "bg-[var(--color-azule-success)]/[0.04]" },
  warning: { accent: "border-l-[var(--color-azule-warning)]",  bg: "bg-[var(--color-azule-warning)]/[0.05]" },
  danger:  { accent: "border-l-[var(--color-azule-danger)]",   bg: "bg-[var(--color-azule-danger)]/[0.04]" },
};

export function KpiCard({ label, value, unit, hint, tone = "default", icon }: Props) {
  const t = TONE[tone];
  const display = typeof value === "number"
    ? (unit === "FCFA" ? formatFCFA(value) : formatNombreCompta(value, 2))
    : value;

  return (
    <div className={"rounded-md border border-[var(--color-azule-border)] border-l-[3px] " + t.accent + " " + t.bg + " transition-shadow hover:shadow-sm"}>
      <div className="p-2.5 lg:p-3">
        <div className="flex items-center justify-between text-[10px] font-medium uppercase tracking-wider text-[var(--color-azule-muted)]">
          <span>{label}</span>
          {icon}
        </div>
        <div className="mt-1.5 text- lg:text-sm font-semibold text-[var(--color-azule-text)] tabular whitespace-nowrap overflow-hidden">
          {display}
          {unit && unit !== "FCFA" && (
            <span className="text-xs font-normal text-[var(--color-azule-muted)] ml-1">{unit}</span>
          )}
        </div>
        {hint && <div className="text-[10px] text-[var(--color-azule-muted)] mt-0.5">{hint}</div>}
      </div>
    </div>
  );
}
