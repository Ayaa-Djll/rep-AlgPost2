(function ($) {
  $(function () {
    window.AlgPostLayout.bindNavbar("operations.html");
    const mock = window.ALGPOST_MOCK, names = mock.bureaux.map(b => b.name), ALL = "Toutes les opérations";
    const money = v => Math.round(v).toLocaleString("fr-FR");
    let rows = [];

    $("#opInput").html(`<option>${ALL}</option>` + Object.entries(mock.operationsByPrestation)
      .map(([p, list]) => `<optgroup label="${p}">${list.slice(1).map(o => `<option>${o}</option>`).join("")}</optgroup>`).join(""));
    $("#opBureauSelect").html(`<option value="Tous">Tous</option>` + names.map(n => `<option value="${n}">${n}</option>`).join(""));

    function search() {
      const from = $("#opFrom").val(), to = $("#opTo").val(), b = $("#opBureauSelect").val();
      if (!from || !to || from > to) return window.AlgPostLayout.toast("Vérifiez les dates « Du » et « Au ».");
      const dates = [];
      for (let t = new Date(from); t <= new Date(to) && dates.length < 366; t.setUTCDate(t.getUTCDate() + 1)) dates.push(t.toISOString().slice(0, 10));
      const list = b === "Tous" ? names : [b];
      $("#opState").text("Chargement…");
      window.AlgPostAPI.getStats({ bureaux: list, dates, prestation: "Toutes les prestations", operation: $("#opInput").val() })
        .done(data => {
          rows = list.map(name => {
            const own = data.filter(r => r.bureau === name && r.operations > 0);
            const days = new Set(own.map(r => r.date)).size, ops = own.reduce((t, r) => t + r.operations, 0);
            return { bureau: name, days, ops, amount: own.reduce((t, r) => t + r.montant, 0), avg: days ? Math.round(ops / days) : 0 };
          }).filter(r => r.ops).sort((a, c) => c.amount - a.amount);
          $("#opState").text("Données de test (fictives), pas des données réelles.");
          $("#opTotal").text(money(rows.reduce((t, r) => t + r.ops, 0)));
          $("#opAmount").text(money(rows.reduce((t, r) => t + r.amount, 0)) + " DA");
          $("#opBureaux").text(rows.length);
          const $body = $("#opsBody").empty();
          rows.forEach(r => $body.append(`<tr><td><strong>${r.bureau}</strong></td><td>${r.days}</td><td class="font-mono">${money(r.ops)}</td><td class="font-mono">${money(r.amount)}</td><td class="text-right font-mono"><strong>${r.avg}</strong></td></tr>`));
          if (!rows.length) $body.append('<tr><td colspan="5">Aucun résultat pour cette recherche.</td></tr>');
        })
        .fail(xhr => $("#opState").text(`Erreur de chargement (${xhr.status}). Réessayez.`));
    }

    $("#btnSearchOps").on("click", search);
    $("#btnExportOps").on("click", () => window.AlgPostLayout.exportCsv("operations_blida_TEST.csv",
      ["Bureau", "Jours actifs", "Opérations", "Montant (DA)", "Moyenne/jour"],
      rows.map(r => [r.bureau, r.days, r.ops, r.amount, r.avg])));
    search();
  });
})(jQuery);
