// Seules les fiches structurées et les identifiants favoris sont persistés.
function readList(key) {
  try {
    const list = JSON.parse(localStorage.getItem("tf." + key));
    if (Array.isArray(list)) return list;
  } catch (e) {
    notify("Stockage local indisponible.");
  }
  return [];
}
function saveList(key, list) {
  try {
    localStorage.setItem("tf." + key, JSON.stringify(list));
    return true;
  } catch (e) {
    notify("Enregistrement impossible. Vérifiez le stockage du navigateur.");
    return false;
  }
}
async function loadCVs() {
  let base = window.offlineCVs;
  if (location.protocol !== "file:") {
    try {
      const response = await fetch(root + "data/cvs.json");
      if (response.ok) base = await response.json();
    } catch (e) {
      notify("Mode hors ligne · copie locale utilisée");
    }
  }
  return [...readList("added"), ...base];
}
