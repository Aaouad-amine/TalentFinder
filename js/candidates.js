let onlyFav = params.get("fav") === "1";
const fields = {
  prenom: "Prénom",
  nom: "Nom",
  titre: "Intitulé du poste",
  ville: "Ville",
  experience: "Expérience (années)",
  niveau: "Niveau d’études",
  competences: "Compétences séparées par des virgules",
  langues: "Langues séparées par des virgules",
  texte: "Résumé professionnel (facultatif)",
};
const splitList = (s) => [
  ...new Map(
    s
      .split(",")
      .map((x) => x.trim())
      .filter(Boolean)
      .map((x) => [normalize(x), x]),
  ).values(),
];
let modal, controller;
start(() => {
  main.innerHTML = `<div class="sectionTitle"><h1>Candidats</h1><button class="btn btn-primary" id="import">${icon("upload")} Importer un CV</button></div>
    <section class="card"><div class="tools"><input type="search" class="form-control" placeholder="Rechercher par nom ou poste" aria-label="Nom ou poste" id="name">
    <button id="toggle" class="btn"></button></div>
    <div class="table-responsive"><table class="table align-middle"><thead><tr><th>Candidat</th><th>Ville</th><th>Expérience</th><th>Favoris</th><th>Fiche</th></tr></thead><tbody></tbody></table></div></section>
    <div class="modal fade" id="edit" tabindex="-1" aria-labelledby="modalTitle"><div class="modal-dialog modal-lg modal-dialog-scrollable"><div class="modal-content">
    <div class="modal-header"><h2 id="modalTitle">Ajouter un CV fictif</h2><button class="btn-close" data-bs-dismiss="modal" aria-label="Fermer"></button></div>
    <div class="modal-body">
    <details id="ai"><summary>Importer avec Gemini (PDF ou texte)</summary>
    <p>Utilisez uniquement un CV fictif. L’analyse envoie le texte à Google Gemini. La clé reste temporaire. Sans clé, remplissez la fiche ci-dessous.</p>
    <label>Fichier PDF ou TXT · 5 Mo maximum<input id="file" type="file" accept=".pdf,.txt" class="form-control"></label>
    <label>Texte du CV<textarea id="raw" rows="3" class="form-control" maxlength="30000"></textarea></label>
    <label>Clé API Gemini<input id="key" type="password" autocomplete="off" class="form-control"></label>
    <button type="button" class="btn btn-primary mt-2" id="run">Analyser avec Gemini</button>
    <div id="status" role="status"></div></details>
    <form class="row g-3" id="manual">
    ${Object.entries(fields)
      .map(
        ([
          k,
          v,
        ]) => `<label class="${["competences", "langues", "texte"].includes(k) ? "col-12" : "col-md-6"}">${v}
    ${k === "texte" ? '<textarea rows="3" class="form-control" name="texte" maxlength="2000"></textarea>' : `<input class="form-control" name="${k}" required ${k === "experience" ? 'type="number" min="0" max="80" step="0.1"' : 'maxlength="' + (["competences", "langues"].includes(k) ? 500 : 100) + '"'}>`}</label>`,
      )
      .join("")}
    </form></div>
    <div class="modal-footer"><button class="btn btn-light" data-bs-dismiss="modal">Annuler</button><button form="manual" class="btn btn-primary">Enregistrer le CV</button></div>
    </div></div></div>`;
  $("#toggle").onclick = () => {
    onlyFav = !onlyFav;
    renderList();
  };
  $("#name").oninput = renderList;
  modal = new bootstrap.Modal($("#edit"));
  $("#import").onclick = () => {
    $("#ai").open = true;
    modal.show();
  };
  $("#edit").addEventListener("hidden.bs.modal", () => {
    controller?.abort();
    $("#manual").reset();
    for (const id of ["key", "file", "raw"]) $("#" + id).value = "";
    $("#status").textContent = "";
    $("#ai").open = false;
  });
  $("#manual").onsubmit = addCV;
  $("#manual").oninput = (e) => e.target.setCustomValidity("");
  $("#file").onchange = readFile;
  $("#run").onclick = runAI;
  renderList();
  if (params.has("add")) {
    if (location.protocol !== "file:")
      history.replaceState(null, "", "candidates.html");
    modal.show();
  }
});
function renderList() {
  const rows = cvs.filter(
    (c) =>
      (!onlyFav || favorites.includes(c.id)) &&
      normalize(c.prenom + " " + c.nom + " " + c.titre).includes(
        normalize($("#name").value),
      ),
  );
  $("#toggle").className = "btn " + (onlyFav ? "btn-primary" : "btn-light");
  $("#toggle").innerHTML =
    icon("bookmark") +
    (onlyFav ? "Afficher tous les CV" : "Favoris uniquement");
  $("tbody").innerHTML =
    rows
      .map(
        (
          c,
        ) => `<tr><td><a class="person" href="${profileLink(c)}">${avatar(c)}<div>${esc(c.prenom + " " + c.nom)}<small>${esc(c.titre)}</small></div></a></td>
    <td>${esc(c.ville)}</td><td>${years(c.experience)}</td><td>${favorite(c.id)}</td><td><a href="${profileLink(c)}" aria-label="Voir le profil">${icon("arrow-up-right")}</a></td></tr>`,
      )
      .join("") || '<tr><td colspan="5" class="empty">Aucun résultat</td></tr>';
  icons();
}
function addCV(e) {
  e.preventDefault();
  const cv = { id: Date.now() };
  for (const k of Object.keys(fields)) {
    const input = e.target.elements[k],
      v = input.value.trim();
    cv[k] = ["competences", "langues"].includes(k)
      ? splitList(v)
      : k === "experience"
        ? Number(v)
        : v;
    if (
      k !== "texte" &&
      (!v ||
        cv[k].length === 0 ||
        (v.length > input.maxLength && input.maxLength > 0))
    ) {
      input.setCustomValidity(
        "Saisissez une valeur valide et respectez la longueur autorisée.",
      );
      input.reportValidity();
      return;
    }
  }
  if (!saveList("added", [cv, ...readList("added")])) return;
  cvs.unshift(cv);
  onlyFav = false;
  $("#name").value = "";
  renderList();
  modal.hide();
  notify("CV ajouté à la liste");
}
function statusAI(msg, ok = false) {
  $("#status").className = "alert mt-2 alert-" + (ok ? "success" : "warning");
  $("#status").textContent = msg;
}
async function readFile() {
  const file = $("#file").files[0];
  if (!file) return;
  $("#run").disabled = true;
  $("#raw").value = "";
  $("#status").textContent = "Lecture…";
  try {
    const text = await extractText(file);
    if (text.length > 30000 || !text.trim())
      throw Error("Texte vide ou supérieur à 30 000 caractères.");
    if ($("#file").files[0] === file) {
      $("#raw").value = text;
      statusAI("Texte extrait. Vérifiez-le avant l’envoi.", true);
    }
  } catch (e) {
    statusAI(
      "Lecture impossible. " + e.message + " Saisie manuelle disponible.",
    );
  } finally {
    $("#run").disabled = false;
  }
}
async function runAI() {
  const key = $("#key").value.trim(),
    text = $("#raw").value.trim();
  if (!key || !text)
    return statusAI(
      "Indiquez le texte et la clé ou utilisez la saisie manuelle.",
    );
  controller = new AbortController();
  const signal = controller.signal,
    timeout = setTimeout(() => controller.abort(), 35000);
  $("#run").disabled = true;
  $("#status").innerHTML =
    '<span class="spinner-border spinner-border-sm"></span> Analyse en cours…';
  try {
    const cv = await analyze(text, key, signal);
    for (const k of Object.keys(fields)) {
      const el = $("#manual").elements[k];
      el.setCustomValidity("");
      el.value = Array.isArray(cv[k]) ? cv[k].join(", ") : cv[k];
    }
    statusAI("Analyse terminée. Vérifiez la fiche puis enregistrez-la.", true);
  } catch (e) {
    statusAI(
      (e.name === "AbortError" ? "Analyse interrompue." : e.message) +
        " Utilisez la saisie manuelle.",
    );
  } finally {
    clearTimeout(timeout);
    $("#key").value = "";
    $("#run").disabled = false;
  }
}
