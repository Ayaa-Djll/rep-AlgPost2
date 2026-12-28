(function ($) {
  $(function () {
    window.AlgPostLayout.bindNavbar("bureaux.html");
    let bureaux = [];
    const $formCard = $("#newBureauCard");

    $("#communesList").html(window.ALGPOST_MOCK.communesBlida.map(c => `<option value="${c}"></option>`).join(""));

    function render() {
      const q = String($("#searchBureauInput").val() || "").trim().toLowerCase();
      const list = bureaux.filter(b => !q || Object.values(b).some(v => String(v).toLowerCase().includes(q)));
      $("#bureauxCount").text(`${list.length} bureaux affichés sur un total de ${bureaux.length}`);

      const $tbody = $("#bureauxBody");
      const $tpl = $("#bureauRowTemplate");
      $tbody.empty();

      list.forEach((b, i) => {
        const $tr = $($tpl.prop("content").cloneNode(true)).find("tr");
        $tr.find(".col-name strong").text(b.name);
        $tr.find(".col-code").text(b.code);
        $tr.find(".col-cp").text(b.cp);
        $tr.find(".col-wilaya").text(b.wilaya);
        $tr.find(".col-ip").text(b.ip);
        $tr.find(".col-ccp").text(b.ccp);
        $tr.find(".col-classe .badge").text(b.classe);
        $tr.find(".col-status .badge")
          .text(b.status)
          .addClass(b.status === "Actif" ? "badge-success" : "badge-warning");
        $tr.find("[data-edit]").attr("data-edit", i);
        $tr.find("[data-del]").attr("data-del", i);
        $tbody.append($tr);
      });
    }

    $("#bureauxBody").on("click", "[data-del]", function () {
      bureaux.splice(Number($(this).data("del")), 1);
      render();
      window.AlgPostLayout.toast("Bureau supprimé.");
    }).on("click", "[data-edit]", function () {
      const idx = Number($(this).data("edit"));
      const item = bureaux[idx];
      window.AlgPostLayout.openModal({
        title: `Modifier ${item.name}`,
        bodyHtml: `
          <div class="field-group" style="margin-bottom:10px"><label class="field-label">Adresse IP</label><input class="input" id="mIp" value="${item.ip}" /></div>
          <div class="field-group"><label class="field-label">Statut</label><select class="select" id="mStatus"><option ${item.status === "Actif" ? "selected" : ""}>Actif</option><option ${item.status === "Désactivé" ? "selected" : ""}>Désactivé</option></select></div>
        `,
        onConfirm: function () {
          item.ip = $("#mIp").val() || item.ip;
          item.status = $("#mStatus").val();
          render();
          window.AlgPostLayout.toast("Bureau mis à jour.");
        }
      });
    });

    $("#btnToggleAddBureau").on("click", function () { $formCard.toggleClass("is-hidden"); });
    $("#btnCancelBureau").on("click", function () { $formCard.addClass("is-hidden"); });
    $("#btnSaveBureau").on("click", function () {
      const name = String($("#bName").val() || "").trim().toUpperCase();
      if (!name) return window.AlgPostLayout.toast("Nom du bureau requis.");
      bureaux.unshift({
        name,
        code: $("#bCode").val() || "12345",
        cp: $("#bCp").val() || "12345",
        wilaya: "Blida",
        ip: $("#bIp").val() || "192.168.1.10",
        ccp: $("#bCcp").val() || "318099",
        classe: $("#bClasse").val(),
        status: "Actif"
      });
      $formCard.addClass("is-hidden");
      render();
      window.AlgPostLayout.toast("Bureau ajouté : " + name);
    });

    $("#searchBureauInput").on("input", render);

    window.AlgPostAPI.getBureaux().done(function (res) {
      bureaux = res.slice();
      render();
    });
  });
})(jQuery);
