/* Builds flow diagrams from data-flow="Step one|Step two|Step three" */
document.querySelectorAll("[data-flow]").forEach(el => {
  el.classList.add("flow");
  el.innerHTML = el.dataset.flow.split("|")
    .map(t => `<span class="n">${t}</span>`).join('<span class="a" aria-hidden="true"></span>');
  el.setAttribute("role", "img");
  el.setAttribute("aria-label", el.dataset.flow.split("|").join(", then "));
});

/* Tabs: one panel at a time so the page never needs a long scroll */
const tabs = [...document.querySelectorAll(".tabs button")];
function show(id) {
  if (!tabs.some(t => t.dataset.t === id)) id = tabs[0].dataset.t;
  tabs.forEach(t => t.setAttribute("aria-selected", t.dataset.t === id));
  document.querySelectorAll("main > section").forEach(s => s.hidden = s.id !== id);
  document.querySelector("main").scrollTop = 0;
}
tabs.forEach(t => t.addEventListener("click", () => {
  history.replaceState(null, "", "#" + t.dataset.t);
  show(t.dataset.t);
}));
show(location.hash.slice(1));
addEventListener("hashchange", () => show(location.hash.slice(1)));
