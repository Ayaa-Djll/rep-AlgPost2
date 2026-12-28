/* Démonstration sans backend : le mot de passe n'est ni vérifié ni enregistré */
$(function () {
  let signup = false;
  const read = key => { try { return JSON.parse(localStorage.getItem(key)); } catch (e) { return null; } };
  $("#switch").on("click", function () {
    signup = !signup;
    $(".signup").prop("hidden", !signup);
    $("#forgot").toggle(!signup);
    $("#submit").text(signup ? "S'inscrire" : "Se connecter");
    $(this).text(signup ? "Déjà un compte ? Se connecter" : "Pas de compte ? S'inscrire");
    $("#msg").text("");
  });
  $("#eye").on("click", () => $("#password").attr("type", (i, t) => (t === "password" ? "text" : "password")));
  $("#forgot").on("click", () => $("#msg").text("Contactez le Super Administrateur."));
  $("#authForm").on("submit", function (e) {
    e.preventDefault();
    const name = $("#name").val().trim(), email = $("#email").val().trim(), pass = $("#password").val();
    if (!name || pass.length < 6 || (signup && !/^\S+@\S+\.\S+$/.test(email)))
      return $("#msg").text("Remplissez tous les champs (mot de passe : 6 caractères minimum).");
    const accounts = read("algpostAccounts") || {};
    if (signup) {
      if (accounts[name]) return $("#msg").text("Ce nom est déjà utilisé.");
      accounts[name] = { email, role: "Visiteur" };
      localStorage.setItem("algpostAccounts", JSON.stringify(accounts));
    }
    const account = accounts[name] || { email: "moha@algerieposte.dz", role: "Super Administrateur" };
    localStorage.setItem("algpostSession", JSON.stringify({ name, email: account.email, role: account.role }));
    location.href = "index.html";
  });
});
