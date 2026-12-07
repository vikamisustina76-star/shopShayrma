(() => {
  "use strict";

  function addTabIcons() {
    const icons = [
      ["шаур", "🌯"],
      ["шашлык", "🍢"],
      ["грил", "🔥"],
      ["напит", "🥤"],
      ["соус", "🥣"],
      ["закуск", "🥗"],
      ["полуфаб", "🥟"],
      ["десерт", "🍰"],
      ["контакт", "📍"],
      ["достав", "🛵"]
    ];

    document.querySelectorAll(
      '[role="tab"], [data-tab-target]'
    ).forEach(tab => {
      if (tab.querySelector(".home-tab-icon")) return;

      const label = (tab.textContent || "").trim().toLowerCase();
      const found = icons.find(([word]) => label.includes(word));
      const emoji = found ? found[1] : "🍽️";

      const icon = document.createElement("span");
      icon.className = "home-tab-icon";
      icon.textContent = emoji;
      icon.setAttribute("aria-hidden", "true");

      tab.insertBefore(icon, tab.firstChild);
    });
  }

  function decorateFooter() {
    const footer = document.querySelector("footer");
    if (!footer || footer.querySelector(".home-footer-note")) return;

    const note = document.createElement("div");
    note.className = "home-footer-note";
    note.textContent = "Домашний вкус. С душой.";

    footer.appendChild(note);
  }

  function init() {
    addTabIcons();
    decorateFooter();
    console.log("[HOME DESIGN] Иконки и подвал готовы");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
