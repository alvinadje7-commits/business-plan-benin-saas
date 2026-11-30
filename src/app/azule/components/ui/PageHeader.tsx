import type { ReactNode } from "react";

export function PageHeader({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: ReactNode }) {
  return (
    <div className="flex items-end justify-between mb-4 pb-3 border-b border-[var(--color-azule-border)]">
      <div>
        <h1 className="text-lg font-semibold text-[var(--color-azule-text)]">{title}</h1>
        {subtitle && <p className="text-xs text-[var(--color-azule-muted)] mt-1">{subtitle}</p>}
      </div>
      {actions && <div className="flex gap-2">{actions}</div>}
    </div>
  );
}
