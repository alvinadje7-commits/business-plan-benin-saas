const fs = require('fs');
const path = 'src/app/azule/views/FinancementView.tsx';
let lines = fs.readFileSync(path, 'utf8').split('\n');
let out = [];
let skipWrapper = false;
for (let i = 0; i < lines.length; i++) {
  const l = lines[i];
  const t = l.trim();
  // Supprime description
  if (t.includes('{h.description}')) continue;
  // Supprime le wrapper Apport / Dette / Investisseur
  if (t === '<div className="text-xs mt-2 space-y-0.5">') { skipWrapper = true; continue; }
  if (skipWrapper) {
    if (t.startsWith('<div>Apport :') || t.startsWith('<div>Dette :') || t.startsWith('<div>Investisseur :')) continue;
    if (t === '</div>') { skipWrapper = false; continue; }
    continue;
  }
  // Supprime ligne TRI / Capital / Horizon
  if (t.includes('TRI cible investisseur')) continue;
  out.push(l);
}
let s = out.join('\n');
// Répare le badge ACTIVE (classe cassée text-)
s = s.replace('className="text- px-2', 'className="text- px-2');
fs.writeFileSync(path, s);
console.log('✅ Cartes H1/H2/H3 = titre seul');
