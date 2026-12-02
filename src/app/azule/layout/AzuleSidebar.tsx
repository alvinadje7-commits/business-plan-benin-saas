import { useState } from "react";
import {
  LayoutGrid, DollarSign, Landmark, TrendingUp, Banknote, BarChart3,
  GitBranch, FileText, Download, ClipboardList, Search,
} from "lucide-react";
import type { AzuleView } from "../AzuleApp";
import { useAzuleStore } from "../store/azuleStore";

const ITEMS: Array<{ id: AzuleView; label: string; icon: typeof LayoutGrid }> = [
  { id: "fiche-collecte",  label: "Fiche de Collecte",    icon: ClipboardList },
  { id: "programme",         label: "Programme & Surfaces", icon: LayoutGrid },
  { id: "budget",            label: "Budget",               icon: DollarSign },
  { id: "financement",       label: "Financement",          icon: Landmark },
  { id: "exploitation",      label: "Exploitation",         icon: TrendingUp },
  { id: "chiffre-affaires", label: "Chiffres d'affaires", icon: Banknote },
  { id: "etats-financiers",  label: "Etats financiers",     icon: BarChart3 },
  { id: "scenarios",         label: "Scenarios",            icon: GitBranch },
  { id: "note",              label: "Note bancabilite",     icon: FileText },
  { id: "exports",           label: "Exports",              icon: Download },
];

export function AzuleSidebar({ active, onNavigate }: { active: AzuleView; onNavigate: (v: AzuleView) => void }) {
  const { syncStatus } = useAzuleStore();
  const [query, setQuery] = useState("");
  const filtered = ITEMS.filter((it) => it.label.toLowerCase().includes(query.toLowerCase()));
  return (
    <header style={{ width: "100%", background: "linear-gradient(90deg, #0F2340, #1A3560)", color: "#fff", borderBottom: "2px solid #C9A86A" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 16, padding: "12px 16px 8px 16px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, flexShrink: 0 }}>
          <div style={{ width: 36, height: 36, borderRadius: 10, background: "#C9A86A", color: "#0F2340", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: 18 }}>A</div>
          <div>
            <div style={{ fontSize: 15, fontWeight: 800, letterSpacing: 1, lineHeight: 1 }}>AZULE</div>
            <div style={{ fontSize: 11, color: "rgba(255,255,255,0.65)" }}>Assinie-Mafia</div>
          </div>
          <span style={{ fontSize: 10, padding: "3px 8px", borderRadius: 99, border: "1px solid rgba(255,255,255,0.25)", color: "rgba(255,255,255,0.8)" }}>Confidentiel</span>
        </div>
        <nav style={{ flex: 1, display: "flex", gap: 6, overflowX: "auto", paddingBottom: 2 }}>
          {filtered.map(({ id, label, icon: Icon }) => {
            const isActive = active === id;
            return (
              <button key={id} onClick={() => onNavigate(id)} style={{ flexShrink: 0, display: "flex", alignItems: "center", gap: 7, padding: "8px 14px", borderRadius: 99, border: "none", cursor: "pointer", fontSize: 13, fontWeight: isActive ? 700 : 400, background: isActive ? "#C9A86A" : "transparent", color: isActive ? "#0F2340" : "rgba(255,255,255,0.85)", boxShadow: isActive ? "0 4px 14px rgba(201,168,106,0.35)" : "none" }}>
                <Icon style={{ width: 15, height: 15 }} />
                <span style={{ whiteSpace: "nowrap" }}>{label}</span>
              </button>
            );
          })}
        </nav>
        <div style={{ display: "flex", alignItems: "center", gap: 10, flexShrink: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6, background: "rgba(255,255,255,0.10)", borderRadius: 99, padding: "6px 10px" }}>
            <Search style={{ width: 14, height: 14, color: "rgba(255,255,255,0.7)" }} />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Rechercher un onglet..." style={{ background: "transparent", border: "none", outline: "none", color: "#fff", fontSize: 12, width: 140 }} />
          </div>
          <span style={{ fontSize: 11, padding: "5px 10px", borderRadius: 99, background: "rgba(255,255,255,0.10)", display: "flex", alignItems: "center", gap: 6, whiteSpace: "nowrap" }}>
            <span style={{ width: 8, height: 8, borderRadius: 99, background: syncStatus === "synced" ? "#22C55E" : "#F59E0B" }} />
            Sync NEON - {syncStatus}
          </span>
          <div style={{ width: 32, height: 32, borderRadius: 99, background: "#C9A86A", color: "#0F2340", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 800 }}>JD</div>
        </div>
      </div>
      <div style={{ padding: "0 16px 8px 16px", fontSize: 10, color: "rgba(255,255,255,0.5)" }}>Strictement confidentiel - v1.0</div>
    </header>
  );
}
