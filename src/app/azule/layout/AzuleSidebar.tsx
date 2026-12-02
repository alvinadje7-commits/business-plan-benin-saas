import {
  LayoutGrid, DollarSign, Landmark, TrendingUp, Banknote, BarChart3,
  GitBranch, FileText, Download, ClipboardList,
} from "lucide-react";
import type { AzuleView } from "../AzuleApp";

const ITEMS: Array<{ id: AzuleView; label: string; icon: typeof LayoutGrid }> = [
  { id: "fiche-collecte",  label: "Fiche de Collecte",    icon: ClipboardList },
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
    <header className="w-full shrink-0 bg-[var(--color-azule-primary)] text-white">
      <div className="flex items-center gap-4 px-4 pt-3 pb-2">
        <div className="shrink-0">
          <div className="text- uppercase tracking-widest text-[var(--color-azule-accent)] font-medium">AZULÉ</div>
          <div className="text-base font-semibold leading-tight">Assinie-Mafia</div>
          <div className="text- text-white/60">Business plan hôtelier</div>
        </div>
        <nav className="flex-1 flex gap-1 overflow-x-auto pb-1 scrollbar-thin">
          {ITEMS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => onNavigate(id)}
              className={"shrink-0 flex items-center gap-2 px-3 py-2 rounded text- transition-colors whitespace-nowrap " +
                (active === id
                  ? "bg-[var(--color-azule-accent)] text-white font-medium"
                  : "text-white/80 hover:bg-white/10 hover:text-white")}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{label}</span>
            </button>
          ))}
        </nav>
      </div>
      <div className="px-4 pb-2 text- text-white/50">Strictement confidentiel · v1.0</div>
    </header>
  );
}
