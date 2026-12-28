(function ($) {
  $(function () {
    window.AlgPostLayout.bindNavbar("qualite.html");
    let data = null;
    let anomalies = [];

    function render() {
      if (!data) return;
      $("#qLate").text(data.kpis.late);
      $("#qSilent").text(data.kpis.silent);
      $("#qDup").text(data.kpis.duplicates);

      const $list = $("#anomaliesList");
      const $tpl = $("#anomalyItemTemplate");
      $list.empty();

      if (!anomalies.length) {
        $list.append(`<p class="page-subtitle">Aucune anomalie en attente.</p>`);
        return;
      }

      anomalies.forEach(a => {
        const $item = $($tpl.prop("content").cloneNode(true)).find(".anomaly-item");
        $item.find(".a-tag").text(a.tag).addClass("badge-" + a.tagType);
        $item.find(".a-title").text(a.title);
        $item.find(".a-desc").text(a.desc);
        $item.find(".a-date").text("Date d'alerte : " + a.date);
        $item.find("[data-resolve]").attr("data-resolve", a.id);
        $list.append($item);
      });
    }

    $("#anomaliesList").on("click", "[data-resolve]", function () {
      const id = $(this).data("resolve");
      anomalies = anomalies.filter(a => a.id !== id);
      render();
      window.AlgPostLayout.toast("Anomalie régularisée.");
    });

    $("#btnExportReport").on("click", function () {
      window.AlgPostLayout.exportCsv(
        "rapport_qualite_blida.csv",
        ["Type", "Titre", "Date"],
        anomalies.map(a => [a.tag, a.title, a.date])
      );
    });

    window.AlgPostAPI.getQuality().done(function (res) {
      data = res;
      anomalies = res.anomalies.slice();
      render();
    });
  });
})(jQuery);
