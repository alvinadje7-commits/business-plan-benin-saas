import {
  LayoutGrid, DollarSign, Landmark, TrendingUp, Banknote, BarChart3,
  GitBranch, FileText, Download,
} from "lucide-react";
import type { AzuleView } from "../AzuleApp";

const ITEMS: Array<{ id: AzuleView; label: string; icon: typeof LayoutGrid }> = [
  { id: "programme",         label: "Programme & Surfaces", icon: LayoutGrid },
  { id: "budget",            label: "Budget",               icon: DollarSign },
  { id: "financement",       label: "Financement",          icon: Landmark },
  { id: "exploitation",      label: "Exploitation",         icon: TrendingUp },
  { id: "chiffre-affaires", label: "Chiffres d'affaires", icon: Banknote },
  { id: "etats-financiers",  label: "États financiers",     icon: BarChart3 },
  { id: "scenarios",         label: "Scénarios",            icon: GitBranch },
  { id: "note",              label: "Note bancabilité",     icon: FileText },
  { id: "exports",           label: "Exports",              icon: Download },
];

export function AzuleSidebar({ active, onNavigate }: { active: AzuleView; onNavigate: (v: AzuleView) => void }) {
  return (
    <aside className="w-[260px] shrink-0 bg-[var(--color-azule-primary)] text-white flex flex-col">
      <div className="p-4 border-b border-white/10">
        <div className="text-xs uppercase tracking-widest text-[var(--color-azule-accent)] font-medium">AZULÉ</div>
        <div className="text-lg font-semibold mt-1">Assinie-Mafia</div>
        <div className="text-xs text-white/60 mt-1">Business plan hôtelier</div>
      </div>
      <nav className="flex-1 p-2 space-y-0.5">
        {ITEMS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => onNavigate(id)}
            className={"w-full flex items-center gap-2.5 px-3 py-2 rounded text-sm transition-colors text-left " +
              (active === id
                ? "bg-[var(--color-azule-accent)] text-white font-medium"
                : "text-white/80 hover:bg-white/10 hover:text-white")}
          >
            <Icon className="w-4 h-4 shrink-0" />
            <span className="truncate">{label}</span>
          </button>
        ))}
      </nav>
      <div className="p-3 text-[10px] text-white/50 border-t border-white/10">
        Strictement confidentiel · v1.0
      </div>
    </aside>
  );
}
