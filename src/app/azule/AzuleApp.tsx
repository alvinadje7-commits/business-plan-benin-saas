import { useState, useEffect } from "react";
import { AzuleShell } from "./layout/AzuleShell";
import ProgrammeView from "./views/ProgrammeView";
import BudgetView from "./views/BudgetView";
import FinancementView from "./views/FinancementView";
import ExploitationView from "./views/ExploitationView";
import ChiffreAffairesView from "./views/ChiffreAffairesView";
import EtatsFinanciersView from "./views/EtatsFinanciersView";
import ScenariosView from "./views/ScenariosView";
import NoteBancabiliteView from "./views/NoteBancabiliteView";
import ExportsView from "./views/ExportsView";
import FicheCollecteView from "./views/FicheCollecteView";
import { useAzuleStore } from "./store/azuleStore";

function PromoteurHeader() {
  const { syncStatus } = useAzuleStore();
  const label = syncStatus === "synced" ? "Enregistre - Sync NEON - Synced" : syncStatus === "loading" ? "Enregistrement en cours..." : syncStatus === "idle" ? "En attente de connexion" : "Erreur de connexion - reessayer";
  const color = syncStatus === "synced" ? "#22C55E" : syncStatus === "loading" ? "#F59E0B" : syncStatus === "idle" ? "#94A3B8" : "#EF4444";
  return (
    <header style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, padding: "12px 20px", background: "#FFFFFF", borderBottom: "1px solid #E2E8F0" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <div style={{ width: 32, height: 32, borderRadius: 10, background: "#C9A86A", color: "#0F2340", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800 }}>A</div>
        <div><div style={{ fontWeight: 800, fontSize: 14 }}>AZULE</div><div style={{ fontSize: 11, color: "#64748B" }}>Assinie-Mafia</div></div>
      </div>
      <div style={{ fontSize: 13, fontWeight: 700 }}>Espace Promoteur - Fiche de Collecte</div>
      <span style={{ fontSize: 11, padding: "5px 10px", borderRadius: 99, background: "#F0FDF4", border: "1px solid #BBF7D0", display: "flex", alignItems: "center", gap: 6 }}><span style={{ width: 8, height: 8, borderRadius: 99, background: color }} />{label}</span>
    </header>
  );
}

export type AzuleView =
  | "programme" | "budget" | "financement" | "exploitation"
  | "chiffre-affaires" | "etats-financiers" | "scenarios" | "note" | "exports" | "fiche-collecte";

function isPromoteurMode() {
  return new URLSearchParams(window.location.search).get("promoteur") === "1";
}

const VIEWS: Record<AzuleView, () => JSX.Element> = {
  programme: ProgrammeView,
  budget: BudgetView,
  financement: FinancementView,
  exploitation: ExploitationView,
  "chiffre-affaires": ChiffreAffairesView,
  "etats-financiers": EtatsFinanciersView,
  scenarios: ScenariosView,
  note: NoteBancabiliteView,
  exports: ExportsView,
  "fiche-collecte": FicheCollecteView,
};

function getInitialView(): AzuleView {
  if (isPromoteurMode()) return "fiche-collecte";
  const parts = window.location.pathname.split("/").filter(Boolean);
  const v = parts[1] as AzuleView | undefined;
  return v && v in VIEWS ? v : "programme";
}

export default function AzuleApp() {
  if (isPromoteurMode()) {
    return (
      <div style={{ minHeight: "100vh", background: "#F8FAFC" }}>
        <PromoteurHeader />
        <div style={{ padding: 20 }}><FicheCollecteView /></div>
      </div>
    );
  }
  const [view, setView] = useState<AzuleView>(getInitialView);

  function navigate(v: AzuleView) {
    window.history.pushState({}, "", "/azule/" + v);
    setView(v);
  }

  useEffect(() => {
    const onPop = () => setView(getInitialView());
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  const View = VIEWS[view];
  return (
    <div className="azule-scope min-h-screen">
      <AzuleShell view={view} onNavigate={navigate}>
        <View />
      </AzuleShell>
    </div>
  );
}
