// The markup of the Aethor brand for a page, whatever renders it: the floating mark (the crystal, its glow and its
// shadow, a link to aethorframework.org) with the page's name beside it, and the "Powered by Aethor" credit, where
// only "Aethor" is a link. css/brand.css styles both; a viewer's own script only decides where they go.
//
//   <body data-app-name="Orders API" data-aethor-logo="/aethor/logo/aethor-logo.svg">
//   <script src="/aethor/js/brand.js"></script>
//   AethorBrand.mark()   // => <div class="aethor-brand">…</div>
//   AethorBrand.credit() // => <span class="aethor-credit">…</span>
//
// The logo is `data-aethor-logo` on <body>, else ../logo/aethor-logo.svg from this script, as AethorDesign.copy_to
// lays the tree out. The name is `data-app-name`, else "API docs". The credit's link has the class
// `aethor-credit-link`, which brand.css does not style: a viewer's script uses it to tell that link from its own.
(function (global) {
  const SITE = "https://aethorframework.org/";
  const CREDIT = "Powered by Aethor";
  const UNTITLED = "API docs";
  const script = document.currentScript;
  const defaultLogo = script && script.src ? new URL("../logo/aethor-logo.svg", script.src).href : "";

  function data() {
    return document.body ? document.body.dataset : {};
  }

  function link(className) {
    const anchor = document.createElement("a");
    anchor.className = className;
    anchor.href = SITE;
    anchor.target = "_blank";
    anchor.rel = "noopener";
    return anchor;
  }

  function span(className) {
    const element = document.createElement("span");
    element.className = className;
    return element;
  }

  function mark() {
    const name = data().appName || UNTITLED;
    const box = document.createElement("div");
    box.className = "aethor-brand";

    const anchor = link("aethor-mark");
    anchor.title = CREDIT;
    anchor.setAttribute("aria-label", CREDIT);
    const lift = span("aethor-float");
    const crystal = document.createElement("img");
    crystal.src = data().aethorLogo || defaultLogo;
    crystal.alt = "";
    lift.append(crystal);
    anchor.append(span("aethor-glow"), lift, span("aethor-shadow"));

    const title = span("aethor-name");
    title.textContent = name;
    title.title = name;
    box.append(anchor, title);
    return box;
  }

  function credit() {
    const line = span("aethor-credit");
    const words = span("aethor-credit-text");
    words.textContent = "Powered by ";
    const anchor = link("aethor-credit-link");
    anchor.textContent = "Aethor";
    anchor.title = CREDIT;
    line.append(words, anchor);
    return line;
  }

  global.AethorBrand = Object.freeze({ SITE, CREDIT, mark, credit });
})(window);
