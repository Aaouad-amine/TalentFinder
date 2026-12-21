// Normalisation sans confondre Java et JavaScript. Les technologies composées
// gardent leur sens et comptent pour un seul critère.
const normalize = (s) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
function keywords(s) {
  const terms =
    normalize(s).match(
      /spring\s+boot\b|java\s+ee\b|power\s+bi\b|machine\s+learning\b|c\+\+|c#|\.net\b|[a-z0-9]+(?:\.[a-z0-9]+)*/g,
    ) || [];
  return [...new Set(terms.map((t) => t.replace(/\s+/g, " ")))];
}
function pattern(term) {
  const literal = term
    .replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
    .replace(/ /g, "\\s+");
  return new RegExp("(?<![a-z0-9])" + literal + "(?![a-z0-9#]|\\+\\+)", "gi");
}
function evaluateCV(cv, terms) {
  const content = normalize(
    [cv.titre, ...cv.competences, cv.texte].join(" | "),
  );
  const found = terms.filter((t) => pattern(t).test(content));
  return {
    cv,
    found,
    score: terms.length
      ? Math.round((100 * found.length) / terms.length)
      : null,
  };
}
function highlight(s, terms) {
  const marks = [];
  for (const t of terms)
    for (const m of normalize(s).matchAll(pattern(t)))
      marks.push([m.index, m.index + m[0].length]);
  let out = "",
    end = 0;
  for (const [a, b] of marks.sort((x, y) => x[0] - y[0] || y[1] - x[1])) {
    if (a < end) continue;
    out += esc(s.slice(end, a)) + "<mark>" + esc(s.slice(a, b)) + "</mark>";
    end = b;
  }
  return out + esc(s.slice(end));
}
