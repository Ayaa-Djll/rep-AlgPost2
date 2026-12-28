(function ($) {
  $(function () {
    window.AlgPostLayout.bindNavbar("utilisateurs.html");
    let users = [];

    function render() {
      const $tbody = $("#usersBody");
      const $tpl = $("#userRowTemplate");
      $tbody.empty();

      users.forEach((u, idx) => {
        const $tr = $($tpl.prop("content").cloneNode(true)).find("tr");
        $tr.find(".col-name strong").text(u.name);
        $tr.find(".col-email").text(u.email);
        $tr.find(".col-role .badge").text(u.role).addClass("badge-" + u.roleType);
        $tr.find(".col-bureau").text(u.bureau);
        $tr.find("[data-edit]").attr("data-edit", idx);
        $tr.find("[data-del]").attr("data-del", idx).toggle(!u.locked);
        $tbody.append($tr);
      });
    }

    $("#usersBody").on("click", "[data-del]", function () {
      users.splice(Number($(this).data("del")), 1);
      render();
      window.AlgPostLayout.toast("Utilisateur supprimé.");
    }).on("click", "[data-edit]", function () {
      const u = users[Number($(this).data("edit"))];
      window.AlgPostLayout.openModal({
        title: `Modifier ${u.name}`,
        bodyHtml: `<div class="field-group"><label class="field-label">Rôle</label><select class="select" id="mRole"><option ${u.role === "Super Administrateur" ? "selected" : ""}>Super Administrateur</option><option ${u.role === "Visiteur" ? "selected" : ""}>Visiteur</option></select></div>`,
        onConfirm: function () {
          u.role = $("#mRole").val();
          render();
          window.AlgPostLayout.toast("Rôle mis à jour.");
        }
      });
    });

    $("#btnCreateUser").on("click", function () {
      const name = String($("#newUserName").val() || "").trim();
      const email = String($("#newUserEmail").val() || "").trim();
      const role = $("#newUserRole").val();
      if (!name || !email) return window.AlgPostLayout.toast("Nom et e-mail requis.");
      users.push({ id: Date.now(), name, email, role, roleType: "info", bureau: "Tous" });
      $("#newUserName").val("");
      $("#newUserEmail").val("");
      render();
      window.AlgPostLayout.toast("Utilisateur créé : " + name);
    });

    window.AlgPostAPI.getUsers().done(function (res) {
      users = res.slice();
      render();
    });
  });
})(jQuery);
