(function ($) {
  $(function () {
    window.AlgPostLayout.bindNavbar("fichiers.html");
    let allFiles = [];

    function render(rows) {
      $("#filesCount").text(`${rows.length} fichiers trouvés`);
      const $tbody = $("#filesBody");
      const $tpl = $("#fileRowTemplate");
      $tbody.empty();

      rows.forEach(f => {
        const $tr = $($tpl.prop("content").cloneNode(true)).find("tr");
        $tr.find(".col-name").text(f.name);
        $tr.find(".col-bureau strong").text(f.bureau);
        $tr.find(".col-date").text(f.date);
        $tr.find(".col-imported").text(f.importedAt);
        $tr.find("[data-open]").attr("data-open", f.name);
        $tr.find("[data-dl]").attr("data-dl", f.name);
        $tbody.append($tr);
      });
    }

    $("#filesBody").on("click", "[data-open]", function () {
      const name = $(this).data("open");
      const file = allFiles.find(x => x.name === name);
      if (!file) return;
      window.AlgPostLayout.openModal({
        title: `Aperçu : ${file.name}`,
        confirmText: "Fermer",
        bodyHtml: `<p><strong>Bureau :</strong> ${file.bureau}</p><p><strong>Journée comptable :</strong> ${file.date}</p><p><strong>Lignes :</strong> ${file.rowsCount}</p><p><strong>Montant total :</strong> ${file.totalDa} DA</p>`
      });
    }).on("click", "[data-dl]", function () {
      const name = $(this).data("dl");
      window.AlgPostLayout.exportCsv(name.replace(".xlsx", ".csv"), ["Fichier", "Bureau", "Date"], allFiles.filter(f => f.name === name).map(f => [f.name, f.bureau, f.date]));
    });

    const inRange = d => {
      const iso = d.split("/").reverse().join("-"), from = $("#dateFrom").val(), to = $("#dateTo").val();
      return (!from || iso >= from) && (!to || iso <= to);
    };

    $("#btnSearchFiles").on("click", function () {
      const q = String($("#fileNameInput").val() || "").trim().toLowerCase();
      const b = $("#bureauFilter").val();
      render(allFiles.filter(f => (!q || f.name.toLowerCase().includes(q)) && (b === "Tous" || f.bureau === b) && inRange(f.date)));
    });

    window.AlgPostAPI.getFiles().done(function (res) {
      allFiles = res;
      const bureaux = window.ALGPOST_MOCK.bureaux.map(b => b.name);
      $("#bureauFilter").html(`<option value="Tous">Tous</option>` + bureaux.map(b => `<option value="${b}">${b}</option>`).join(""));
      render(allFiles);
    });
  });
})(jQuery);
