const page = document.body.dataset.page,
  root = page === "index" ? "" : "../",
  pages = root + "pages/";
const $ = (s) => document.querySelector(s),
  main = $("main"),
  params = new URLSearchParams(location.search);
const esc = (value) =>
  String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
const icon = (name) => `<i data-lucide="${name}" aria-hidden="true"></i>`;
const icons = () => lucide.createIcons();
let cvs = [],
  favorites = readList("favorites"),
  timer;
function notify(msg) {
  $("#notice").textContent = msg;
  clearTimeout(timer);
  timer = setTimeout(() => ($("#notice").textContent = ""), 3600);
}
function navbar() {
  const nav = [
    ["index", "Accueil"],
    ["search", "Recherche"],
    ["candidates", "Candidats"],
    ["dashboard", "Tableau de bord"],
  ];
  $("header").innerHTML = `<nav class="navbar navbar-expand-lg container">
    <a class="brand" href="${root}index.html"><img src="${root}assets/icons/logo.svg" width="36" alt="">Talent<span>Finder</span></a>
    <button class="navbar-toggler" data-bs-toggle="collapse" data-bs-target="#links" aria-label="Menu">${icon("menu")}</button>
    <div class="collapse navbar-collapse" id="links"><div class="navbar-nav mx-auto">
    ${nav.map(([id, name]) => `<a class="nav-link ${id === page ? "active" : ""}" href="${id === "index" ? root : pages}${id}.html">${name}</a>`).join("")}</div>
    <a class="saved" href="${pages}candidates.html?fav=1">${icon("bookmark")} Favoris <span id="favCount">${favorites.length}</span></a>
    <a class="btn btn-primary" href="${pages}candidates.html?add=1">${icon("plus")} Ajouter un CV</a></div></nav>`;
}
function favorite(id) {
  const on = favorites.includes(id),
    label = on ? "Retirer des favoris" : "Ajouter aux favoris";
  return `<button data-fav="${id}" class="bookmark ${on ? "on" : ""}" aria-label="${label}" title="${label}" aria-pressed="${on}">${icon("bookmark")}</button>`;
}
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-fav]");
  if (!b) return;
  const id = Number(b.dataset.fav),
    remove = favorites.includes(id);
  const next = remove ? favorites.filter((x) => x !== id) : [...favorites, id];
  if (!saveList("favorites", next)) return;
  favorites = next;
  $("#favCount").textContent = next.length;
  b.outerHTML = favorite(id);
  if (page === "candidates") renderList();
  icons();
  notify(remove ? "Retiré des favoris" : "Ajouté aux favoris");
});
function avatar(c) {
  return c.photo
    ? `<img class="avatar" src="${root}assets/images/${c.photo}.jpg" alt="">`
    : `<span class="avatar">${esc(c.prenom[0] + c.nom[0])}</span>`;
}
const years = (n) => n + " an" + (n > 1 ? "s" : "");
const profileLink = (c, q = "") =>
  pages + "profile.html?id=" + c.id + "&q=" + encodeURIComponent(q);
function badges(c, found = [], all = false) {
  const hit = (s) => found.some((t) => pattern(t).test(normalize(s)));
  const skills = [...c.competences].sort((a, b) => hit(b) - hit(a));
  return (
    '<div class="tags">' +
    skills
      .slice(0, all ? undefined : 3)
      .map((s) => `<span class="badge ${hit(s) ? "hit" : ""}">${esc(s)}</span>`)
      .join("") +
    (!all && skills.length > 3
      ? `<span class="badge" title="${esc(skills.slice(3).join(", "))}">+${skills.length - 3}</span>`
      : "") +
    "</div>"
  );
}
function scoreBlock({ score, found }) {
  return score === null
    ? ""
    : `<div class="score">Correspondance <strong>${score} %</strong>
  <div class="progress"><div class="progress-bar" style="width:${score}%"></div></div>
  <small>Critères trouvés · ${esc(found.join(", ") || "aucun")}</small></div>`;
}
function card(result, q) {
  const { cv: c, found } = result;
  return `<div class="col-12 col-md-6 col-lg-4"><article class="card h-100">
    <div class="d-flex align-items-center gap-3">${avatar(c)}<div class="flex-grow-1"><h3>${esc(c.prenom + " " + c.nom)}</h3>${esc(c.titre)}</div>${favorite(c.id)}</div>
    <div class="meta">${icon("map-pin")}${esc(c.ville)} <span></span>${icon("briefcase-business")}${years(c.experience)} d’expérience</div>
    ${badges(c, found)}${scoreBlock(result)}
    <a class="view" href="${profileLink(c, q)}">Voir le profil ${icon("arrow-up-right")}</a>
  </article></div>`;
}
async function start(init) {
  navbar();
  icons();
  cvs = await loadCVs();
  init();
  icons();
}
