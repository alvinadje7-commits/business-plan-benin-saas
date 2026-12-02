export function AzuleHero({ onVoirProgramme }: { onVoirProgramme: () => void }) {
  return (
    <section style={{ position: "relative", width: "100%", height: 520, overflow: "hidden", background: "#0F2340" }}>
      <img src="/azule-hero.jpg" alt="AZULE - Vue aerienne" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(15,35,64,0.10) 0%, rgba(15,35,64,0.10) 45%, rgba(15,35,64,0.78) 100%)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 16, padding: "24px 24px 28px 24px", color: "#fff", flexWrap: "wrap" }}>
        <div style={{ maxWidth: 640 }}>
          <span style={{ display: "inline-block", fontSize: 11, fontWeight: 700, letterSpacing: 1, padding: "6px 12px", borderRadius: 99, background: "rgba(201,168,106,0.95)", color: "#0F2340" }}>Etude de faisabilite</span>
          <div style={{ marginTop: 12, fontSize: 44, fontWeight: 900, letterSpacing: 3, lineHeight: 1 }}>AZULE</div>
          <div style={{ marginTop: 6, fontSize: 14, fontWeight: 700, letterSpacing: 1.5 }}>ASSINIE-MAFIA - COTE D'IVOIRE</div>
          <div style={{ marginTop: 8, fontSize: 16, color: "rgba(255,255,255,0.92)" }}>Un hotel de 90 cles et un parc aquatique familial</div>
          <button onClick={onVoirProgramme} style={{ marginTop: 16, padding: "10px 18px", borderRadius: 99, border: "none", cursor: "pointer", background: "#C9A86A", color: "#0F2340", fontSize: 13, fontWeight: 800 }}>Voir le programme</button>
        </div>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "flex-end" }}>
          <span style={{ padding: "10px 14px", borderRadius: 12, background: "rgba(255,255,255,0.16)", border: "1px solid rgba(255,255,255,0.25)", backdropFilter: "blur(6px)", fontSize: 13, fontWeight: 700, whiteSpace: "nowrap" }}>90 cles - 83 chambres + 7 suites</span>
          <span style={{ padding: "10px 14px", borderRadius: 12, background: "rgba(255,255,255,0.16)", border: "1px solid rgba(255,255,255,0.25)", backdropFilter: "blur(6px)", fontSize: 13, fontWeight: 700, whiteSpace: "nowrap" }}>7 164 m2 batis</span>
          <span style={{ padding: "10px 14px", borderRadius: 12, background: "rgba(255,255,255,0.16)", border: "1px solid rgba(255,255,255,0.25)", backdropFilter: "blur(6px)", fontSize: 13, fontWeight: 700, whiteSpace: "nowrap" }}>21 182 282 466 FCFA TTC</span>
        </div>
      </div>
    </section>
  );
}
