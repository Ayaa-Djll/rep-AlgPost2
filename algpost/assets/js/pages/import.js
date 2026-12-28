(function ($) {
  $(function () {
    window.AlgPostLayout.bindNavbar("import.html");
    let queue = [];
    const summary = window.ALGPOST_MOCK.lastImportSummary;

    function renderQueue() {
      $("#queueTitle").text(`Fichiers à importer (${queue.length})`);
      const $tbody = $("#queueBody");
      const $tpl = $("#queueRowTemplate");
      $tbody.empty();

      if (!queue.length) {
        $tbody.append(`<tr><td colspan="5" class="page-subtitle">Aucun fichier en attente.</td></tr>`);
        return;
      }

      queue.forEach(item => {
        const $tr = $($tpl.prop("content").cloneNode(true)).find("tr");
        $tr.attr("data-id", item.id);
        $tr.find(".col-file").text(item.file);
        $tr.find(".col-bureau strong").text(item.bureau);
        $tr.find(".col-date").text(item.date);
        $tr.find(".col-status").text(item.status).addClass("badge-" + item.statusType);
        $tr.find("[data-confirm]").toggle(!!item.canConfirmDate).attr("data-confirm", item.id);
        $tr.find("[data-remove]").attr("data-remove", item.id);
        $tbody.append($tr);
      });
    }

    function renderSummary() {
      $("#pillImported").text(`${summary.imported} fichiers importés`);
      $("#pillVerify").text(`${summary.toVerify} à vérifier`);
      $("#pillRejected").text(`${summary.rejected} refusés`);

      const $tbody = $("#anomaliesBody");
      const $tpl = $("#anomalyRowTemplate");
      $tbody.empty();
      summary.anomalies.forEach(a => {
        const $tr = $($tpl.prop("content").cloneNode(true)).find("tr");
        $tr.find(".col-file").text(a.file);
        $tr.find(".col-problem").text(a.problem).addClass("badge-" + a.type);
        $tr.find(".col-detail").text(a.detail);
        $tbody.append($tr);
      });
    }

    function addFiles(list) {
      Array.from(list).forEach(f => {
        queue.push({
          id: Date.now() + Math.random(),
          file: f.name,
          bureau: "À vérifier",
          date: "13/11/2026",
          status: "Prêt",
          statusType: "success",
          canConfirmDate: false
        });
      });
      renderQueue();
      window.AlgPostLayout.toast(`${list.length} fichier(s) ajouté(s).`);
    }

    $("#queueBody").on("click", "[data-confirm]", function () {
      const id = String($(this).data("confirm"));
      const row = queue.find(q => String(q.id) === id);
      if (row) {
        row.status = "Prêt";
        row.statusType = "success";
        row.canConfirmDate = false;
      }
      renderQueue();
      window.AlgPostLayout.toast("Date confirmée.");
    }).on("click", "[data-remove]", function () {
      const id = String($(this).data("remove"));
      queue = queue.filter(q => String(q.id) !== id);
      renderQueue();
    });

    const $dropzone = $("#dropzone");
    const $excelInput = $("#excelInput");

    $dropzone.on("click", function () { $excelInput.trigger("click"); });
    $dropzone.on("dragover", function (e) { e.preventDefault(); $dropzone.addClass("is-dragover"); });
    $dropzone.on("dragleave", function () { $dropzone.removeClass("is-dragover"); });
    $dropzone.on("drop", function (e) {
      e.preventDefault();
      $dropzone.removeClass("is-dragover");
      addFiles(e.originalEvent.dataTransfer.files);
    });
    $excelInput.on("change", function () { addFiles(this.files); });

    $("#btnClearQueue").on("click", function () { queue = []; renderQueue(); });
    $("#btnValidateImport").on("click", function () {
      summary.imported += queue.filter(q => q.status === "Prêt").length;
      queue = [];
      renderQueue();
      renderSummary();
      window.AlgPostLayout.toast("Import validé.");
    });
    $("#btnExportCsv").on("click", function () {
      window.AlgPostLayout.exportCsv(
        "anomalies_import.csv",
        ["Fichier", "Problème", "Détail"],
        summary.anomalies.map(a => [a.file, a.problem, a.detail])
      );
    });

    window.AlgPostAPI.getImportsQueue().done(function (res) {
      queue = res.slice();
      renderQueue();
      renderSummary();
    });
  });
})(jQuery);
