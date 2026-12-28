window.AlgPostLayout = (function ($) {
  function bindNavbar(activeHref) {
    const user = window.ALGPOST_CONFIG.SESSION_USER;
    const $host = $("#app-navbar");
    if (!$host.length) return;

    // Session de démonstration (sans backend) : aucune vraie sécurité
    let session = null;
    try { session = JSON.parse(localStorage.getItem("algpostSession")); } catch (e) {}
    if (!session) return location.replace("login.html");
    const visitor = session.role === "Visiteur";
    if (visitor && ["import.html", "bureaux.html", "utilisateurs.html"].includes(activeHref)) return location.replace("index.html");
    $("body").toggleClass("is-visitor", visitor);
    const save = () => localStorage.setItem("algpostSession", JSON.stringify(session));

    $host.find(".nav-link").each(function () {
      const href = $(this).attr("href");
      $(this).toggleClass("is-active", href === activeHref);
    });

    $("#userModeLabel").text(
      "Mode : " + (window.ALGPOST_CONFIG.USE_MOCK_DATA ? "Données fictives (Mock)" : "API MySQL")
    );

    const roles = [["Super Administrateur", "👑", "Accès complet (Import, Bureaux, Utilisateurs, Permissions)"], ["Visiteur", "👁", "Consultation seule (pas d'import)"]];
    const el = (cls, text) => $("<span>").addClass(cls).text(text);
    const initials = session.name.split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join("");
    $("#userPill").empty().append(el("user-avatar", initials),
      $('<span class="user-meta">').append(el("user-email", session.name + (visitor ? "" : " 👑")), el("user-role", session.role)), el("", "▾"));
    $("#userMenu").empty().append(
      $('<div class="um-head">').append($("<strong>").text(session.name), el("badge badge-info", session.role), el("um-mail", session.email), el("um-mail", "Bureau : Tous")),
      $('<div class="um-title">').text("Changer de rôle (test)"),
      roles.map(r => $('<button type="button" class="um-role">').attr("data-role", r[0]).toggleClass("is-current", r[0] === session.role)
        .append(el("", r[1]), $("<span>").append($("<strong>").text(r[0]), $("<small>").text(r[2])), el("um-check", r[0] === session.role ? "✓" : ""))));

    $("#navBurger").off("click").on("click", function () {
      $("#navLinks").toggleClass("is-open");
    });

    initNavLine($host);

    $("#userPill").off("click").on("click", function (e) {
      e.stopPropagation();
      $("#userMenu").toggleClass("is-open");
    });

    $(document).off("click.algpostMenu").on("click.algpostMenu", function () {
      $("#userMenu").removeClass("is-open");
    });

    $("#userMenu").off("click").on("click", "[data-role]", function () {
      session.role = $(this).data("role");
      save();
      location.reload();
    });

    $("#btnLogout").off("click").on("click", function () {
      localStorage.removeItem("algpostSession");
      location.href = "login.html";
    });
  }

  // Ligne jaune : part de la page précédente puis glisse vers la page active
  function initNavLine($host) {
    const $nav = $host.find(".nav-links");
    const $active = $nav.find(".nav-link.is-active");
    if (!$active.length) return;
    const $line = $('<span class="nav-line" aria-hidden="true"></span>').appendTo($nav);

    function moveTo($link) {
      const el = $link[0];
      if (!el.offsetWidth) return; // menu mobile fermé
      $line.css({ width: el.offsetWidth - 24, transform: `translate(${el.offsetLeft + 12}px, ${el.offsetTop + el.offsetHeight + 2}px)` });
    }

    let previous = null;
    try { previous = sessionStorage.getItem("algpostNav"); } catch (e) {}
    const $previous = $nav.find(".nav-link").filter((i, a) => a.getAttribute("href") === previous);
    moveTo($previous.length ? $previous : $active);
    $line[0].offsetWidth; // applique la position de départ avant d'animer
    $line.addClass("is-ready");
    moveTo($active);
    try { sessionStorage.setItem("algpostNav", $active.attr("href")); } catch (e) {}

    $(window).on("resize", () => moveTo($active));
    $("#navBurger").on("click.navLine", () => setTimeout(() => moveTo($active)));
    if (document.fonts) document.fonts.ready.then(() => moveTo($active));
  }

  function createCustomSelect(containerId, options, initialValue, onChange) {
    const $root = $("#" + containerId);
    if (!$root.length) return null;
    let current = initialValue;
    let opts = options.slice();

    const $trigger = $root.find(".custom-select-trigger");
    const $label = $root.find(".custom-select-value");
    const $menu = $root.find(".custom-select-menu");

    function draw() {
      $label.text(current);
      $menu.empty();
      opts.forEach(opt => {
        const $item = $('<div class="custom-select-option"></div>')
          .attr("data-val", opt)
          .text(opt)
          .toggleClass("is-selected", opt === current);
        $menu.append($item);
      });
    }

    $trigger.off("click").on("click", function (e) {
      e.stopPropagation();
      $(".custom-select").not($root).removeClass("is-open");
      $root.toggleClass("is-open");
    });

    $menu.off("click").on("click", ".custom-select-option", function () {
      current = String($(this).data("val"));
      $root.removeClass("is-open");
      draw();
      if (typeof onChange === "function") onChange(current);
    });

    $(document).on("click.sel_" + containerId, function () {
      $root.removeClass("is-open");
    });

    draw();

    return {
      setOptions(newOptions, nextVal) {
        opts = newOptions.slice();
        current = nextVal !== undefined ? nextVal : opts[0];
        draw();
      },
      getValue: () => current
    };
  }

  function openModal(cfg) {
    const $backdrop = $("#algpostModal");
    if (!$backdrop.length) return;
    $("#modalTitle").text(cfg.title);
    $("#modalBody").html(cfg.bodyHtml);
    $("#modalOk").text(cfg.confirmText || "Enregistrer");
    $backdrop.addClass("is-open");

    const close = () => $backdrop.removeClass("is-open");
    $("#modalClose, #modalCancel").off("click").on("click", close);
    $("#modalOk").off("click").on("click", function () {
      if (typeof cfg.onConfirm === "function") cfg.onConfirm();
      close();
    });
  }

  function toast(message) {
    const $container = $("#toastContainer");
    if (!$container.length) return;
    const $el = $('<div class="toast"></div>').text(message);
    $container.append($el);
    setTimeout(() => $el.remove(), 3200);
  }

  function exportCsv(filename, headers, rows) {
    const csv = [
      headers.join(";"),
      ...rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(";"))
    ].join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
    toast("Export généré : " + filename);
  }

  return { bindNavbar, createCustomSelect, openModal, toast, exportCsv };
})(jQuery);
