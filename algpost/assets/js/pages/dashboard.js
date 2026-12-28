(function ($) {
  $(function () {
    window.AlgPostLayout.bindNavbar("index.html");
    let currentPeriod = "7j";
    let dataMap = null;

    function render() {
      if (!dataMap) return;
      const d = dataMap[currentPeriod];
      $("#kpiBureaux").text(d.activeBureaux);
      $("#kpiRecus").text(`${d.receivedToday} / ${d.totalToday}`);
      $("#kpiPct").text(`${d.receivedPct} %`);
      $("#kpiPave").text(d.pavedTransfers.toLocaleString("fr-FR"));
      $("#kpiMontant").text(d.totalAmountLabel);
      $("#kpiRetards").text(d.lateFiles);
      $("#rankTitle").text(`Classement des bureaux (opérations, ${currentPeriod === "7j" ? "7 jours" : currentPeriod === "30j" ? "30 jours" : "ce mois"})`);

      $("#alertLate").text(`${d.alerts.late} fichiers à rattraper`);
      $("#alertSilent").text(`${d.alerts.silentBureaux} bureaux sans fichier depuis 3 jours`);
      $("#alertDup").text(`${d.alerts.duplicates} doublons détectés`);

      const maxRank = Math.max.apply(null, d.ranking.map(r => r.value));
      const $rows = $("#rankingList .rank-row");
      d.ranking.forEach((item, idx) => {
        const $row = $rows.eq(idx);
        if (!$row.length) return;
        const pct = Math.max(4, (item.value / maxRank) * 100);
        $row.attr("data-bureau", item.name);
        $row.find(".rank-name").text(item.name);
        $row.find(".rank-fill").toggleClass("is-low", !!item.low).css("width", pct + "%");
        $row.find(".rank-val").text(item.value.toLocaleString("fr-FR"));
      });

      $("#rankingList").off("click", ".rank-row").on("click", ".rank-row", function () {
        window.AlgPostLayout.toast(`Bureau ${$(this).data("bureau")} — consulter Statistiques pour comparer.`);
      });

      window.AlgPostCharts.drawLineChart("opsLineChart", d.lineLabels, d.lineValues, 80);
    }

    $("[data-period]").on("click", function () {
      $("[data-period]").removeClass("is-active");
      $(this).addClass("is-active");
      currentPeriod = $(this).data("period");
      render();
    });

    $(window).on("resize", render);

    window.AlgPostAPI.getDashboard().done(function (res) {
      dataMap = res;
      render();
    });
  });
})(jQuery);
