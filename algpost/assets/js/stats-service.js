/* DONNÉES DE TEST (fictives). Avec le backend, l'API remplacera cette génération
   en renvoyant les mêmes lignes : {date, bureau, prestation, operation, operations, montant} */
window.AlgPostTestData = (function () {
  const hash = s => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
  return function ({ bureaux, dates, prestation, operation }) {
    const map = window.ALGPOST_MOCK.operationsByPrestation, rows = [];
    bureaux.forEach(bureau => dates.forEach(date => Object.keys(map).forEach(p => {
      if (prestation !== "Toutes les prestations" && p !== prestation) return;
      map[p].slice(1).forEach(op => {
        if (!operation.startsWith("Toutes") && op !== operation) return;
        const n = hash(bureau + date + op) % (4 + hash(bureau) % 14);
        rows.push({ date, bureau, prestation: p, operation: op, operations: n, montant: n * (1500 + hash(op) % 9000) });
      });
    })));
    return rows;
  };
})();

/* Découpage des périodes (indépendant de la source des données) */
window.AlgPostPeriods = function (period, ref) {
  const [y, m, d] = ref.split("-").map(Number);
  const iso = t => t.toISOString().slice(0, 10);
  const range = (a, b) => { const out = []; for (let t = new Date(a); t <= b; t.setUTCDate(t.getUTCDate() + 1)) out.push(iso(t)); return out; };
  const U = (yy, mm, dd) => new Date(Date.UTC(yy, mm, dd));
  if (period === "1j") return [{ label: ref, dates: [ref] }];
  if (period === "1s") { // dimanche → samedi
    const s = d - U(y, m - 1, d).getUTCDay(), dates = range(U(y, m - 1, s), U(y, m - 1, s + 6));
    return [{ label: `${dates[0]} au ${dates[6]}`, dates }];
  }
  if (period === "1m") return [1, 8, 15, 22].map((a, i) => ({ label: `Semaine ${i + 1}`, dates: range(U(y, m - 1, a), i < 3 ? U(y, m - 1, a + 6) : U(y, m, 0)) }));
  return "Jan Fév Mar Avr Mai Juin Juil Août Sep Oct Nov Déc".split(" ").map((label, i) => ({ label, dates: range(U(y, i, 1), U(y, i + 1, 0)) }));
};
