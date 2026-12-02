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

export type AzuleView =
  | "programme" | "budget" | "financement" | "exploitation"
  | "chiffre-affaires" | "etats-financiers" | "scenarios" | "note" | "exports" | "fiche-collecte";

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
  const parts = window.location.pathname.split("/").filter(Boolean);
  const v = parts[1] as AzuleView | undefined;
  return v && v in VIEWS ? v : "programme";
}

export default function AzuleApp() {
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
