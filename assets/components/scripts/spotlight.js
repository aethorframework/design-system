// Aethor apps portal, spotlight: a button with data-spotlight opens a search over the page (also with Ctrl+K or Cmd+K).
// Typing filters the items, the arrows move through the ones that match, Enter chooses one and Escape closes it. The
// items are the consumer's own (li.spotlight-item with data-value and, to go somewhere, data-href); a choice is told
// with the event spotlight:choose on the dialog, and the page goes to data-href unless the event is cancelled. While it
// is open the focus stays inside it: Tab goes round its controls and a focus that lands outside comes back.
(function () {
  let opener = null;
  let selected = 0;

  const dialog = () => document.querySelector(".spotlight");
  const backdrop = () => document.querySelector(".spotlight-backdrop");
  const input = () => dialog().querySelector(".spotlight-field input");
  const items = () => [...dialog().querySelectorAll(".spotlight-item")];
  const shown = () => items().filter(function (item) { return !item.hidden; });
  const isOpen = () => !!dialog() && dialog().classList.contains("open");

  const FOCUSABLE = "input, button, a[href], [tabindex]:not([tabindex='-1'])";
  const focusable = () => [...dialog().querySelectorAll(FOCUSABLE)].filter(function (el) {
    return !el.disabled && !el.hidden;
  });

  // Tab and Shift+Tab go round the controls of the dialog and never leave it.
  function trap(event) {
    const controls = focusable();
    event.preventDefault();
    if (controls.length === 0) return;
    const last = controls.length - 1;
    const index = controls.indexOf(document.activeElement);
    const step = event.shiftKey ? -1 : 1;
    if (index === -1) controls[event.shiftKey ? last : 0].focus();
    else controls[(index + step + controls.length) % controls.length].focus();
  }

  function render() {
    const query = input().value.trim().toLowerCase();
    items().forEach(function (item, index) {
      if (!item.id) item.id = "spotlight-item-" + index;
      item.hidden = !(item.dataset.search || item.textContent).toLowerCase().includes(query);
      item.setAttribute("aria-selected", "false");
    });
    const matches = shown();
    selected = Math.min(selected, Math.max(matches.length - 1, 0));
    const current = matches[selected];
    if (current) {
      current.setAttribute("aria-selected", "true");
      input().setAttribute("aria-activedescendant", current.id);
    } else {
      input().removeAttribute("aria-activedescendant");
    }
    const empty = dialog().querySelector(".spotlight-empty");
    if (empty) empty.hidden = matches.length > 0;
  }

  function open(trigger) {
    if (!dialog()) return;
    opener = trigger;
    selected = 0;
    dialog().classList.add("open");
    backdrop().classList.add("open");
    input().value = "";
    render();
    input().focus();
  }

  function close() {
    if (!isOpen()) return;
    dialog().classList.remove("open");
    backdrop().classList.remove("open");
    if (opener) opener.focus();
    opener = null;
  }

  function choose(item) {
    if (!item) return;
    const choice = new CustomEvent("spotlight:choose", {
      bubbles: true,
      cancelable: true,
      detail: { value: item.dataset.value, href: item.dataset.href },
    });
    const proceed = dialog().dispatchEvent(choice);
    close();
    if (proceed && item.dataset.href) window.location.assign(item.dataset.href);
  }

  function move(step) {
    const count = shown().length;
    if (count === 0) return;
    selected = (selected + step + count) % count;
    render();
  }

  document.addEventListener("click", function (event) {
    const trigger = event.target.closest("[data-spotlight]");
    if (trigger) { open(trigger); return; }
    if (!isOpen()) return;
    if (event.target.closest(".spotlight-backdrop")) { close(); return; }
    choose(event.target.closest(".spotlight-item"));
  });

  document.addEventListener("keydown", function (event) {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
      const trigger = document.querySelector("[data-spotlight]");
      if (trigger) { event.preventDefault(); open(trigger); }
      return;
    }
    if (!isOpen()) return;
    if (event.key === "Tab") trap(event);
    if (event.key === "Escape") close();
    if (event.key === "ArrowDown") { event.preventDefault(); move(1); }
    if (event.key === "ArrowUp") { event.preventDefault(); move(-1); }
    if (event.key === "Enter") { event.preventDefault(); choose(shown()[selected]); }
  });

  document.addEventListener("focusin", function (event) {
    if (isOpen() && !dialog().contains(event.target)) input().focus();
  });

  document.addEventListener("input", function (event) {
    if (!isOpen() || event.target !== input()) return;
    selected = 0;
    render();
  });

  document.addEventListener("mousemove", function (event) {
    const item = isOpen() && event.target.closest(".spotlight-item");
    if (!item || item.getAttribute("aria-selected") === "true") return;
    selected = shown().indexOf(item);
    render();
  });
})();
