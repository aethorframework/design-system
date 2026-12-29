// Aethor apps portal, theme: applies the saved or system theme before first paint, then lets the switch
// at the head of the sidebar (sun and moon) change between light and dark mode. The choice is kept in
// the browser. The switch is on in dark mode. While the theme changes, the root carries the class
// theme-switching for the length of --theme-duration, so every layer of the page takes the new colours
// at the same pace (motion.css); the class is never there on first paint.
(function () {
  const root = document.documentElement;
  const KEY = "aethor-theme";
  const COLORS = {light: "#F4F5FF", dark: "#070818"};
  const FALLBACK_DURATION = 500;
  let settle = null;

  function saved() {
    try { return localStorage.getItem(KEY); } catch (e) { return null; }
  }

  function duration() {
    const value = parseFloat(getComputedStyle(root).getPropertyValue("--theme-duration"));
    return Number.isFinite(value) ? value : FALLBACK_DURATION;
  }

  function apply(theme) {
    root.dataset.theme = theme;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = COLORS[theme];
    const toggle = document.querySelector("[data-theme-toggle]");
    if (toggle) toggle.setAttribute("aria-checked", String(theme === "dark"));
  }

  // The class goes on and is painted before the theme changes, so the transitions start with its duration; it comes
  // off when they are over.
  function change(theme) {
    clearTimeout(settle);
    root.classList.add("theme-switching");
    void root.offsetWidth;
    apply(theme);
    settle = setTimeout(function () { root.classList.remove("theme-switching"); }, duration() + 50);
  }

  let initial = saved();
  if (initial !== "light" && initial !== "dark") {
    initial = window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
  }
  apply(initial);

  document.addEventListener("DOMContentLoaded", function () {
    const toggle = document.querySelector("[data-theme-toggle]");
    if (!toggle) return;
    apply(root.dataset.theme);
    toggle.addEventListener("click", function () {
      const next = root.dataset.theme === "light" ? "dark" : "light";
      change(next);
      try { localStorage.setItem(KEY, next); } catch (e) {}
    });
  });
})();
