// Aethor apps portal, flyouts: a detail card or a chip's name opens its side flyout; the backdrop, the close button and
// Escape close it, and focus goes back to the button that opened it. While a flyout is open the focus stays inside it:
// Tab goes round its controls and a focus that lands outside comes back.
(function () {
  const FOCUSABLE = "button, a[href], input, [tabindex]:not([tabindex='-1'])";
  let opener = null;

  const current = () => document.querySelector(".flyout.open");

  function focusable(flyout) {
    return [...flyout.querySelectorAll(FOCUSABLE)].filter(function (el) { return !el.disabled && !el.hidden; });
  }

  // Tab and Shift+Tab go round the controls of the flyout and never leave it.
  function trap(event, flyout) {
    const controls = focusable(flyout);
    event.preventDefault();
    if (controls.length === 0) return;
    const last = controls.length - 1;
    const index = controls.indexOf(document.activeElement);
    const step = event.shiftKey ? -1 : 1;
    if (index === -1) controls[event.shiftKey ? last : 0].focus();
    else controls[(index + step + controls.length) % controls.length].focus();
  }

  function closeFlyout() {
    const open = current();
    if (!open) return;
    open.classList.remove("open");
    document.body.classList.remove("flyout-open");
    if (opener) opener.focus();
    opener = null;
  }

  function openFlyout(trigger, flyout) {
    // Another flyout may be open: this one replaces it.
    document.querySelectorAll(".flyout.open").forEach(function (other) { other.classList.remove("open"); });
    opener = trigger;
    flyout.classList.add("open");
    document.body.classList.add("flyout-open");
    flyout.querySelector(".flyout-close").focus();
  }

  document.addEventListener("keydown", function (event) {
    const open = current();
    if (!open) return;
    // A key typed in another dialog (the spotlight) over the flyout is that dialog's.
    const dialog = event.target.closest && event.target.closest("[role=dialog]");
    if (dialog && dialog !== open) return;
    if (event.key === "Escape") closeFlyout();
    if (event.key === "Tab") trap(event, open);
  });

  document.addEventListener("focusin", function (event) {
    const open = current();
    // Another dialog (the spotlight) may be on top of the flyout: the focus is its to keep.
    if (open && !event.target.closest("[role=dialog]")) open.querySelector(".flyout-close").focus();
  });

  document.addEventListener("click", function (event) {
    const trigger = event.target.closest("[data-flyout]");
    if (trigger) {
      const flyout = document.getElementById(trigger.dataset.flyout);
      if (flyout) openFlyout(trigger, flyout);
      return;
    }
    if (event.target.closest("[data-flyout-close]")) closeFlyout();
  });
})();
