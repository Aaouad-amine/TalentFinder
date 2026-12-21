const home = page === "index";
let current = 1;
function hero() {
  return `<div class="art" aria-hidden="true"><div class="orbit"></div><div class="orbit inner"></div>
    <img class="bubble first" src="assets/images/11.jpg" alt=""><img class="bubble last" src="assets/images/5.jpg" alt="">
    <div class="mini"><img src="assets/images/47.jpg" alt=""><b>Sara Amrani</b>Développeuse Full Stack
      <div><span>Java</span><span>Spring Boot</span></div></div>
    <div class="match">${icon("circle-check")} 100 %</div><i class="star">✦</i><i class="star second">✦</i></div>`;
}
function select(key, label, list) {
  return `<label>${label}<select class="form-select" id="${key}"><option value="">Tous</option>${list.map((s) => `<option>${esc(s)}</option>`).join("")}</select></label>`;
}
function filters() {
  const values = (k) => [...new Set(cvs.flatMap((c) => c[k]))].sort();
  return `<div class="filters">${select("ville", "Ville", values("ville"))}
  <label>Expérience min. (ans)<input class="form-control" id="experience" type="number" min="0" max="80" placeholder="0"></label>
  ${select("niveau", "Niveau d’études", values("niveau"))}${select("langues", "Langue", values("langues"))}
  <button type="button" class="btn btn-light" id="reset">${icon("rotate-ccw")} Réinitialiser</button></div>`;
}
start(() => {
  main.innerHTML = `<section class="${home ? "hero" : "panel"}">
    ${home ? hero() : ""}<div class="intro">
    ${
      home
        ? `<div class="eyebrow">${icon("scan-search")} RECHERCHE DE TALENTS</div>
    <h1>Trouvez le <em>profil idéal</em></h1><p>Recherchez des compétences et comparez les CV par score de correspondance.</p>`
        : "<h1>Rechercher des candidats</h1>"
    }
    <form class="input-group searchbox" action="${pages}search.html">
      ${icon("search")}<input name="q" id="q" type="search" maxlength="180" aria-label="Mots-clés" placeholder="Java, Spring Boot, SQL…" value="${esc(params.get("q"))}">
      <button class="btn btn-primary">Rechercher ${icon("arrow-right")}</button>
    </form>
    ${home ? `<div class="popular">Suggestions ${["Java, Spring Boot", "Python", "React", "DevOps"].map((t) => `<button>${t}</button>`).join("")}</div>` : ""}
    </div>${home ? "" : filters()}</section>
    <div class="sectionTitle"><h2 id="heading" aria-live="polite"></h2>
    ${home ? `<a id="all">Voir tout ${icon("arrow-right")}</a>` : `<select class="form-select" id="sort" aria-label="Trier"><option value="score">Meilleur score</option><option value="exp">Expérience décroissante</option><option value="name">Nom de famille</option></select>`}</div>
    <div class="row g-4" id="results"></div><nav id="pagination" aria-label="Pagination"></nav>`;
  const refresh = () => {
    current = 1;
    renderResults();
  };
  $("section").addEventListener("input", refresh);
  if (home)
    document.querySelectorAll(".popular button").forEach(
      (b) =>
        (b.onclick = () => {
          $("#q").value = b.textContent;
          refresh();
        }),
    );
  else {
    setupAssistant();
    $("#sort").onchange = refresh;
    $("#reset").onclick = () => {
      document
        .querySelectorAll("main select,main input")
        .forEach((el) => (el.value = ""));
      $("#sort").value = "score";
      refresh();
    };
    $(".searchbox").onsubmit = (e) => {
      e.preventDefault();
      refresh();
      $("#heading").scrollIntoView({ block: "center" });
    };
  }
  renderResults();
});
function renderResults() {
  const q = $("#q").value.trim(),
    terms = keywords(q);
  let rows = cvs
    .map((c) => evaluateCV(c, terms))
    .filter((r) => !q || r.score > 0);
  if (!home) {
    const value = (id) => $("#" + id).value;
    rows = rows.filter(
      ({ cv: c }) =>
        ["ville", "niveau"].every((k) => !value(k) || value(k) === c[k]) &&
        c.experience >= Number(value("experience")) &&
        (!value("langues") || c.langues.includes(value("langues"))),
    );
    if (location.protocol !== "file:")
      history.replaceState(null, "", "?q=" + encodeURIComponent(q));
  }
  const sort = home ? "score" : $("#sort").value;
  rows.sort((a, b) =>
    sort === "exp"
      ? b.cv.experience - a.cv.experience
      : sort === "name"
        ? a.cv.nom.localeCompare(b.cv.nom)
        : b.score - a.score,
  );
  $("#heading").innerHTML =
    home && !q
      ? "Profils à découvrir"
      : `Résultats <span class="count">${rows.length}</span>`;
  if (home) $("#all").href = pages + "search.html?q=" + encodeURIComponent(q);
  const size = home ? 3 : 6;
  $("#results").innerHTML = rows.length
    ? rows
        .slice((current - 1) * size, current * size)
        .map((r) => card(r, q))
        .join("")
    : '<div class="empty"><h3>Aucun résultat</h3>Essayez un autre mot-clé ou retirez un filtre.</div>';
  $("#pagination").innerHTML =
    !home && rows.length > size
      ? Array.from(
          { length: Math.ceil(rows.length / size) },
          (_, i) =>
            `<button class="btn ${current === i + 1 ? "btn-primary" : "btn-light"}">${i + 1}</button>`,
        ).join("")
      : "";
  document.querySelectorAll("#pagination button").forEach(
    (b) =>
      (b.onclick = () => {
        current = Number(b.textContent);
        renderResults();
        $("#heading").scrollIntoView();
      }),
  );
  icons();
}

// Bonus : l’IA transforme une phrase en critères. Aucun CV n’est envoyé.
function setupAssistant() {
  $(".panel").insertAdjacentHTML(
    "beforeend",
    `<details class="assistant"><summary>Recherche en langage naturel avec Gemini</summary>
    <p>Seule votre demande est transmise à Google. Les CV restent dans le navigateur.</p>
    <label>Besoin de recrutement<input class="form-control" maxlength="500" id="phrase" placeholder="Je cherche un profil Java et Spring Boot à Casablanca avec 4 ans d’expérience minimum"></label>
    <label>Clé API Gemini<input type="password" class="form-control" id="token" autocomplete="off"></label>
    <button class="btn btn-primary" id="interpret">Appliquer les critères</button>
    <div class="mt-2" role="status" id="explanation"></div></details>`,
  );
  $("#interpret").onclick = async () => {
    const text = $("#phrase").value.trim(),
      key = $("#token").value.trim(),
      info = $("#explanation");
    if (!text || !key) {
      info.textContent = "Saisissez une phrase et votre clé Gemini.";
      return;
    }
    $("#interpret").disabled = true;
    info.textContent = "Analyse en cours…";
    const controller = new AbortController(),
      timeout = setTimeout(() => controller.abort(), 30000);
    try {
      const data = await askGemini(
        key,
        `Extrais les critères professionnels de la demande. Réponds en JSON. Champs obligatoires : mots (liste de compétences techniques explicites uniquement), ville, langues (une langue), niveau (diplôme), experience (nombre minimum en années). Utilise une chaîne vide ou 0 pour les filtres absents. Demande : ${text}`,
        controller.signal,
      );
      if (
        !Array.isArray(data.mots) ||
        !data.mots.length ||
        !data.mots.every((x) => typeof x === "string" && x.trim()) ||
        !Number.isFinite(data.experience) ||
        data.experience < 0 ||
        data.experience > 80
      )
        throw Error();
      const values = {};
      for (const k of ["ville", "langues", "niveau"]) {
        const option = [...$("#" + k).options].find(
          (o) => normalize(o.value) === normalize(data[k]),
        );
        if (!option) throw Error();
        values[k] = option.value;
      }
      $("#q").value = data.mots.join(", ");
      for (const k in values) $("#" + k).value = values[k];
      $("#experience").value = data.experience || "";
      $("#sort").value = "score";
      current = 1;
      renderResults();
      info.textContent =
        "Classement par proportion de critères trouvés après filtrage. Critères retenus · " +
        $("#q").value;
    } catch (e) {
      info.textContent =
        "Impossible de traduire cette demande. Vérifiez vos critères et votre clé ou utilisez les filtres manuels.";
    } finally {
      clearTimeout(timeout);
      $("#token").value = "";
      $("#interpret").disabled = false;
    }
  };
}
