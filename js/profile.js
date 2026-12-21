start(() => {
  const c = cvs.find((v) => v.id === Number(params.get("id"))),
    q = params.get("q") || "";
  main.innerHTML = `<a href="search.html?q=${encodeURIComponent(q)}" id="back">${icon("arrow-left")} Retour aux profils</a>`;
  if (!c) {
    main.innerHTML += "<h1>Profil introuvable</h1>";
    return;
  }
  const terms = keywords(q),
    r = evaluateCV(c, terms),
    missing = terms.filter((t) => !r.found.includes(t));
  main.innerHTML += `<article class="card detail"><div class="d-flex gap-3 align-items-center">${avatar(c)}
    <div class="flex-grow-1"><h2>${esc(c.prenom + " " + c.nom)}</h2>${highlight(c.titre, r.found)}</div>${favorite(c.id)}</div>
    ${scoreBlock(r)}${terms.length ? `<p>${r.found.length} sur ${terms.length} critères trouvés. ${missing.length ? "Non trouvés · " + esc(missing.join(", ")) : ""}</p><small>Le score mesure uniquement la présence des mots-clés dans le CV.</small>` : ""}
    <ul class="list-group list-group-flush my-3">${[
      ["Ville", c.ville],
      ["Expérience", years(c.experience)],
      ["Études", c.niveau],
      ["Langues", c.langues.join(", ")],
    ]
      .map(
        ([label, val]) =>
          `<li class="list-group-item">${label}<b>${esc(val)}</b></li>`,
      )
      .join("")}</ul>
    <h3>Compétences</h3>${badges(c, r.found, true)}
    ${c.texte ? `<h3>Présentation</h3><p>${highlight(c.texte, r.found)}</p>` : ""}</article>`;
  if (
    document.referrer &&
    new URL(document.referrer).origin === location.origin
  )
    $("#back").onclick = (e) => {
      e.preventDefault();
      history.back();
    };
});
