// Aethor apps portal, sidebar: folds to a narrow rail and back, and the choice is kept in the browser as
// the theme is.
(function () {
  const KEY = "aethor-sidebar";

  function fold(folded) {
    const workspace = document.getElementById("workspace");
    const toggle = document.querySelector("[data-sidebar-toggle]");
    if (!workspace || !toggle) return;
    workspace.classList.toggle("sidebar-folded", folded);
    toggle.setAttribute("aria-expanded", String(!folded));
  }

  document.addEventListener("DOMContentLoaded", function () {
    let folded = false;
    try { folded = localStorage.getItem(KEY) === "folded"; } catch (e) {}
    fold(folded);
    const toggle = document.querySelector("[data-sidebar-toggle]");
    if (!toggle) return;
    toggle.addEventListener("click", function () {
      const next = toggle.getAttribute("aria-expanded") === "true";
      fold(next);
      try { localStorage.setItem(KEY, next ? "folded" : "open"); } catch (e) {}
    });
  });
})();
