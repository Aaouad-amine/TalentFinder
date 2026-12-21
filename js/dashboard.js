start(() => {
  const freq = new Map();
  cvs.forEach((c) =>
    c.competences.forEach((s) => {
      const k = normalize(s),
        v = freq.get(k) || { name: s, n: 0 };
      v.n++;
      freq.set(k, v);
    }),
  );
  const top = [...freq.values()].sort((a, b) => b.n - a.n).slice(0, 8);
  main.innerHTML = `<h1>Tableau de bord</h1><div class="row g-3 my-3">
  ${[
    ["users", "CV disponibles", cvs.length, "candidates.html"],
    ["bookmark", "Favoris", favorites.length, "candidates.html?fav=1"],
    ["layers", "Compétences distinctes", freq.size, "search.html"],
  ]
    .map(
      ([i, n, v, url]) =>
        `<div class="col-md-4"><a class="card stat" href="${url}">${icon(i)}${n}<strong>${v}</strong></a></div>`,
    )
    .join("")}</div>
  <section class="card"><h2>Compétences les plus fréquentes</h2><p>Nombre de CV par compétence</p><div class="chart"><canvas id="chart" aria-label="${esc(top.map((t) => t.name + " " + t.n).join(", "))}"></canvas></div></section>`;
  new Chart($("#chart"), {
    type: "bar",
    data: {
      labels: top.map((t) => t.name),
      datasets: [
        {
          label: "CV",
          data: top.map((t) => t.n),
          backgroundColor: "#098577",
          borderRadius: 6,
          barThickness: 21,
        },
      ],
    },
    options: {
      indexAxis: "y",
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: { ticks: { precision: 0 } },
        y: { grid: { display: false } },
      },
    },
  });
});
