(function ($) {
  $(function () {
    window.AlgPostLayout.bindNavbar("statistiques.html");
    const mock = window.ALGPOST_MOCK, UI = window.AlgPostLayout;
    const COLORS = ["#0e57d0", "#0d8a5c", "#f4b400", "#7c3aed", "#dc2626", "#0891b2", "#64748b", "#db2777", "#65a30d"];
    const ALL = "Toutes les opérations de cette prestation";
    const classOf = name => (mock.bureaux.find(b => b.name === name) || {}).classe || "Non définie";
    const inClasses = () => mock.bureaux.filter(b => classes.includes(b.classe)).map(b => b.name);
    const money = v => Math.round(v).toLocaleString("fr-FR");
    const sum = (rows, k) => rows.reduce((t, r) => t + r[k], 0);
    const REF = "2026-11-13"; // date des données de test
    let period = "1s", classes = ["R1"], selected = inClasses(), stats = [], requestId = 0;

    const prestation = UI.createCustomSelect("prestationDropdown", mock.prestations, "Toutes les prestations", val => {
      operation.setOptions(mock.operationsByPrestation[val] || [ALL], ALL);
      $("#operationLabel").text(`Opération (${val})`);
      $("#opGroup").toggleClass("is-hidden", val === "Toutes les prestations");
      load();
    });
    const operation = UI.createCustomSelect("operationDropdown", [ALL], ALL, load);

    function renderChips() {
      $("#bureauxChips .bureau-chip").remove();
      selected.forEach((b, i) => $(`<span class="bureau-chip ${["is-blue", "is-green", "is-amber"][i % 3]}">${b} (${classOf(b)})<button type="button">×</button></span>`)
        .insertBefore("#btnAddBureau").find("button").on("click", () => { selected = selected.filter(x => x !== b); renderChips(); load(); }));
      $("#bureauxClassLabel").text(`Bureaux à comparer (classes ${classes.join(", ")})`);
    }

    // Chargement : les données passent par la couche API (test ou backend)
    function load() {
      const buckets = window.AlgPostPeriods(period, REF);
      const id = ++requestId, list = selected.slice();
      $("#statsState").text("Chargement…");
      window.AlgPostAPI.getStats({ bureaux: list, dates: buckets.flatMap(b => b.dates), prestation: prestation.getValue(), operation: operation.getValue() })
        .done(rows => {
          if (id !== requestId) return;
          $("#statsState").text("Données de test (fictives), pas des données réelles.");
          stats = list.map(name => {
            const own = rows.filter(r => r.bureau === name);
            const days = buckets.flatMap(b => b.dates);
            const daily = days.map(d => ({ d, v: sum(own.filter(r => r.date === d), "montant") }));
            const montant = sum(own, "montant"), operations = sum(own, "operations");
            return { name, own, montant, operations, moyenne: operations / days.length, parJour: montant / days.length,
              panier: operations ? montant / operations : 0, meilleur: daily.reduce((a, b) => (b.v > a.v ? b : a)).d,
              values: buckets.map(b => sum(own.filter(r => b.dates.includes(r.date)), "montant")) };
          });
          render(buckets);
        })
        .fail(xhr => { if (id === requestId) $("#statsState").text(`Erreur de chargement (${xhr.status}). Réessayez.`); });
    }

    function render(buckets) {
      const one = period === "1j" || period === "1s";
      const avg = sum(stats, "montant") / (stats.length || 1);
      const ecart = s => (avg ? Math.round((s.montant / avg - 1) * 100) : 0);
      $("#chartTitle").text(one ? "Total (DA) par bureau" : "Montant (DA) par " + (period === "1m" ? "semaine du mois" : "mois"));
      $("#chartMeta").text(`${$("[data-period].is-active").text()} · ${one ? buckets[0].label : REF.slice(0, period === "1m" ? 7 : 4)} · ${operation.getValue() === ALL ? prestation.getValue() : operation.getValue()}`);
      window.AlgPostCharts.drawBars("compareBarChart",
        one ? stats.map(s => s.name) : buckets.map(b => b.label),
        one ? [{ values: stats.map(s => s.montant), colors: COLORS }] : stats.map((s, i) => ({ name: s.name, values: s.values, color: COLORS[i % 9] })));
      $("#chartLegend").html(one ? "" : stats.map((s, i) => `<span><i class="legend-dot" style="background:${COLORS[i % 9]}"></i>${s.name}</span>`).join(""));
      $("#detailsBody").html(stats.map(s => `<tr><td><strong>${s.name}</strong></td><td>${classOf(s.name)}</td><td class="font-mono">${money(s.montant)}</td><td class="font-mono">${money(s.operations)}</td><td class="font-mono">${money(s.moyenne)}</td><td class="font-mono">${s.meilleur}</td><td><span class="badge ${ecart(s) >= 0 ? "badge-success" : "badge-danger"}">${ecart(s) > 0 ? "+" : ""}${ecart(s)}%</span></td></tr>`).join(""));
      const max = Math.max(1, ...stats.map(s => s.montant));
      $("#totalsBars").html(stats.map((s, i) => `<div class="bar-summary-item"><div class="bar-summary-head"><span>${s.name}</span><span>${money(s.montant)} DA</span></div><div class="bar-summary-track"><div class="bar-summary-fill" style="width:${s.montant / max * 100}%;background:${COLORS[i % 9]}"></div></div></div>`).join(""));
      renderPie();
      renderRanking();
    }

    // Répartition : seulement quand un seul bureau est sélectionné
    function renderPie() {
      const s = stats[0], key = prestation.getValue() === "Toutes les prestations" ? "prestation" : "operation";
      const groups = {};
      if (stats.length === 1) s.own.forEach(r => (groups[r[key]] = (groups[r[key]] || 0) + r.montant));
      let parts = Object.entries(groups).filter(p => p[1] > 0).sort((a, b) => b[1] - a[1]);
      if (parts.length > 7) parts = parts.slice(0, 6).concat([["Autres", parts.slice(6).reduce((t, p) => t + p[1], 0)]]);
      const one = stats.length === 1;
      $("#pieCard").toggleClass("is-hidden", !one);
      $("#chartCard, #rankCard, #totalsCard").toggleClass("is-hidden", one);
      if (!one) return;
      $("#pieCard h2").text(`Répartition des montants : ${s.name}`);
      if (!s.montant) { $("#pie").empty(); return $("#pieLegend").text("Aucune donnée pour cette sélection."); }
      if (parts.length < 2) { $("#pie").empty(); return $("#pieLegend").text("Choisissez « Toutes les opérations » pour voir une répartition."); }
      let from = 0;
      const pct = v => v / s.montant * 100;
      const arcs = parts.map((p, i) => { const v = pct(p[1]), c = `<circle cx="21" cy="21" r="15.9155" stroke="${COLORS[i]}" stroke-dasharray="${Math.max(v - .4, .1)} ${100 - Math.max(v - .4, .1)}" stroke-dashoffset="${25 - from}"><title>${p[0]} : ${v.toFixed(1)} %</title></circle>`; from += v; return c; });
      $("#pie").html(`<svg class="donut" viewBox="0 0 42 42" role="img" aria-label="Répartition">${arcs.join("")}<text x="21" y="21" font-size="4.2" font-weight="800">${(s.montant / 1e6).toFixed(2)} M</text><text x="21" y="25.5" font-size="2.4">DA au total</text></svg>`);
      $("#pieLegend").html(parts.map((p, i) => `<div class="pie-row"><span><i class="legend-dot" style="background:${COLORS[i]}"></i>${p[0]}</span><strong>${pct(p[1]).toFixed(1)} %</strong><small>${money(p[1])} DA</small></div>`).join(""));
    }

    // Comparaison (proposition à valider) : 40 % montant/jour, 40 % opérations/jour, 20 % montant moyen
    function renderRanking() {
      const best = k => Math.max(1, ...stats.map(s => s[k]));
      const ranked = stats.map(s => ({ ...s, score: 40 * s.parJour / best("parJour") + 40 * s.moyenne / best("moyenne") + 20 * s.panier / best("panier") })).sort((a, b) => b.score - a.score);
      const top = ranked[0];
      const diff = (a, b) => (b ? `${a >= b ? "+" : ""}${Math.round((a / b - 1) * 100)} %` : "n/a");
      $("#ranking").html(ranked.length < 2 ? "<p>Sélectionnez au moins deux bureaux.</p>" :
        `<p><strong>${top.name}</strong> (${classOf(top.name)}) a le meilleur score sur la période : ${Math.round(top.score)}/100.</p><ul>` +
        ranked.slice(1).map(s => `<li>${s.name} (${classOf(s.name)}) : score ${Math.round(s.score)}. Écart de ${top.name} : montant ${diff(top.montant, s.montant)}, opérations ${diff(top.operations, s.operations)}, montant moyen ${diff(top.panier, s.panier)}.</li>`).join("") +
        "</ul><p>Recommandation : examiner les écarts sur plusieurs périodes avant toute décision. Aucune classe n'est modifiée.</p>");
    }

    $("#btnAddBureau").on("click", () => {
      const free = inClasses().filter(b => !selected.includes(b));
      if (!free.length) return UI.toast("Tous les bureaux sont déjà ajoutés.");
      UI.openModal({ title: "Ajouter un bureau",
        bodyHtml: `<select class="select" id="mBureau">${free.map(b => `<option value="${b}">${b} (${classOf(b)})</option>`).join("")}</select>`,
        onConfirm: () => { selected.push($("#mBureau").val()); renderChips(); load(); } });
    });
    $("[data-period]").on("click", function () {
      $("[data-period]").removeClass("is-active"); $(this).addClass("is-active");
      period = $(this).data("period"); load();
    });
    $("[data-classe]").on("click", function () { // plusieurs classes possibles
      const c = $(this).data("classe");
      if (classes.includes(c) && classes.length === 1) return;
      classes = classes.includes(c) ? classes.filter(x => x !== c) : classes.concat(c);
      $(this).toggleClass("is-active", classes.includes(c));
      selected = inClasses(); renderChips(); load();
    });
    $("#btnExportExcel").on("click", () => UI.exportCsv("statistiques_blida_TEST.csv",
      ["Bureau", "Classe", "Montant (DA)", "Opérations", "Moyenne/jour", "Meilleur jour"],
      stats.map(s => [s.name, classOf(s.name), s.montant, s.operations, Math.round(s.moyenne), s.meilleur])));
    let timer;
    $(window).on("resize", () => { clearTimeout(timer); timer = setTimeout(load, 200); });
    renderChips();
    load();
  });
})(jQuery);
