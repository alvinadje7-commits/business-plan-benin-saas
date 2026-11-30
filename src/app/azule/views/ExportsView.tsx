import { useState } from "react";
import { useAzuleStore } from "../store/azuleStore";
import { PageHeader } from "../components/ui/PageHeader";
import { Download, FileText, FileSpreadsheet, FileJson, Loader2 } from "lucide-react";

export default function ExportsView() {
  const { project, result } = useAzuleStore();
  const [busy, setBusy] = useState<string | null>(null);

  async function exportJSON() {
    setBusy("json");
    try {
      const blob = new Blob([JSON.stringify({ project, result }, null, 2)], { type: "application/json" });
      download(blob, "azule-" + slug() + ".json");
    } finally { setBusy(null); }
  }

  async function exportPDF() {
    if (!result) return;
    setBusy("pdf");
    try {
      const { default: jsPDF } = await import("jspdf");
      const autoTable = (await import("jspdf-autotable")).default;
      const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });

      doc.setFontSize(16);
      doc.text("AZULE Assinie-Mafia", 14, 20);
      doc.setFontSize(10);
      doc.text("Business plan — " + new Date().toLocaleDateString("fr-FR"), 14, 26);
      doc.text("Strictement confidentiel", 14, 31);

      doc.setFontSize(12);
      doc.text("1. Budget (V7)", 14, 42);
      autoTable(doc, {
        startY: 46,
        head: [["Ligne", "Montant HT (FCFA)"]],
        body: [
          ["Travaux HT", result.budget.travauxHT.toLocaleString("fr-FR")],
          ["Honoraires HT", result.budget.honorairesHT.toLocaleString("fr-FR")],
          ["Total projet HT", result.budget.totalProjetHT.toLocaleString("fr-FR")],
          ["TVA 18 %", result.budget.tvaProjet.toLocaleString("fr-FR")],
          ["Total projet TTC", result.budget.totalProjetTTC.toLocaleString("fr-FR")],
          ["Total général TTC", result.budget.totalGeneralTTC.toLocaleString("fr-FR")],
        ],
        styles: { fontSize: 8 },
      });

      const y1 = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 10;
      doc.setFontSize(12);
      doc.text("2. Ratios bancaires", 14, y1);
      autoTable(doc, {
        startY: y1 + 4,
        head: [["Indicateur", "Valeur"]],
        body: [
          ["TRI projet", result.ratios.triProjet !== null ? (result.ratios.triProjet * 100).toFixed(2) + " %" : "—"],
          ["VAN projet", result.ratios.vanProjet.toLocaleString("fr-FR") + " FCFA"],
          ["DSCR min", Number.isFinite(result.ratios.dscrMin) ? result.ratios.dscrMin.toFixed(2) : "—"],
          ["Payback simple", result.ratios.paybackSimple === Infinity ? "—" : result.ratios.paybackSimple.toFixed(1) + " ans"],
          ["LLCR", Number.isFinite(result.ratios.llcr) ? result.ratios.llcr.toFixed(2) : "—"],
        ],
        styles: { fontSize: 8 },
      });

      doc.save("azule-" + slug() + ".pdf");
    } finally { setBusy(null); }
  }

  async function exportExcel() {
    if (!result) return;
    setBusy("xlsx");
    try {
      const ExcelJS = await import("exceljs");
      const wb = new ExcelJS.Workbook();
      wb.creator = "AZULÉ";
      wb.created = new Date();

      const ws1 = wb.addWorksheet("Budget");
      ws1.columns = [{ header: "Ligne", key: "label", width: 40 }, { header: "Montant HT (FCFA)", key: "montant", width: 20 }];
      result.budget.detailsHonoraires.forEach((h) => ws1.addRow({ label: "Honoraire — " + h.id, montant: h.montant }));
      ws1.addRow({ label: "Total Travaux HT", montant: result.budget.travauxHT });
      ws1.addRow({ label: "Total Honoraires HT", montant: result.budget.honorairesHT });
      ws1.addRow({ label: "Total Projet HT", montant: result.budget.totalProjetHT });
      ws1.addRow({ label: "TVA 18 %", montant: result.budget.tvaProjet });
      ws1.addRow({ label: "Total Projet TTC", montant: result.budget.totalProjetTTC });
      ws1.addRow({ label: "Total Général TTC", montant: result.budget.totalGeneralTTC });

      const ws2 = wb.addWorksheet("Ratios");
      ws2.columns = [{ header: "Année", key: "annee", width: 10 }, { header: "CA", key: "ca", width: 20 }, { header: "EBITDA", key: "ebitda", width: 20 }, { header: "Résultat net", key: "rn", width: 20 }, { header: "DSCR", key: "dscr", width: 12 }];
      result.statements.compteResultat.forEach((c, i) => {
        ws2.addRow({ annee: "A" + c.annee, ca: c.ca, ebitda: c.ebitda, rn: c.resultatNet, dscr: Number.isFinite(result.ratios.dscrParAnnee[i]) ? result.ratios.dscrParAnnee[i] : null });
      });

      const buf = await wb.xlsx.writeBuffer();
      const blob = new Blob([buf], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
      download(blob, "azule-" + slug() + ".xlsx");
    } finally { setBusy(null); }
  }

  function slug() {
    return new Date().toISOString().slice(0, 10);
  }

  function download(blob: Blob, filename: string) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = filename;
    document.body.appendChild(a); a.click();
    document.body.removeChild(a); URL.revokeObjectURL(url);
  }

  return (
    <div>
      <PageHeader title="Exports" subtitle="PDF · Excel · JSON · le projet complet" />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
        <Card
          icon={<FileText className="w-5 h-5" />}
          title="PDF"
          desc="Dossier bancaire : budget V7 + ratios clés. Export standard pour comité de crédit."
          action={<button onClick={exportPDF} disabled={busy === "pdf" || !result} className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded bg-[var(--color-azule-primary)] text-white text-sm disabled:opacity-50">{busy === "pdf" ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />} Télécharger PDF</button>}
        />
        <Card
          icon={<FileSpreadsheet className="w-5 h-5" />}
          title="Excel"
          desc="2 feuilles : Budget + Ratios. Valeurs figées pour l'instant (formules vivantes en V1.1)."
          action={<button onClick={exportExcel} disabled={busy === "xlsx" || !result} className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded bg-[var(--color-azule-success)] text-white text-sm disabled:opacity-50">{busy === "xlsx" ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />} Télécharger Excel</button>}
        />
        <Card
          icon={<FileJson className="w-5 h-5" />}
          title="JSON"
          desc="Projet + résultat complets. Utile pour backup, audit, ou rechargement futur."
          action={<button onClick={exportJSON} disabled={busy === "json"} className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded bg-[var(--color-azule-muted)] text-white text-sm disabled:opacity-50">{busy === "json" ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />} Télécharger JSON</button>}
        />
      </div>

      <div className="mt-4 p-3 rounded border border-[var(--color-azule-warning)]/40 bg-[var(--color-azule-warning)]/5 text-xs text-[var(--color-azule-warning)]">
        <strong>V1.1 à venir</strong> : Excel avec formules vivantes (références entre feuilles), Word éditable (docx), PDF haute qualité multi-pages avec la note de bancabilité complète.
      </div>
    </div>
  );
}

function Card({ icon, title, desc, action }: { icon: React.ReactNode; title: string; desc: string; action: React.ReactNode }) {
  return (
    <div className="bg-white rounded border border-[var(--color-azule-border)] p-4 flex flex-col gap-2">
      <div className="flex items-center gap-2 text-[var(--color-azule-primary)]">{icon}<span className="text-sm font-semibold">{title}</span></div>
      <p className="text-xs text-[var(--color-azule-muted)] flex-1">{desc}</p>
      {action}
    </div>
  );
}
