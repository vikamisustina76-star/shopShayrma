/* KARAPET UPGRADE 2.0 */
(() => {
    "use strict";

    const nav = document.getElementById("karapet-tabs");
    const search = document.getElementById("k2-search-input");
    const status = document.getElementById("k2-search-status");
    const panels = [...document.querySelectorAll("main [data-tab-id]")];
    const buttons = nav ? [...nav.querySelectorAll("[data-tab-target]")] : [];
    const products = [...document.querySelectorAll(".product")];

    if (!nav || !search || !panels.length || !buttons.length) return;

    // Счётчики товаров в категориях
    buttons.forEach(button => {
        const id = button.dataset.tabTarget;
        const panel = panels.find(p => p.dataset.tabId === id);
        const count = panel ? panel.querySelectorAll(".product").length : 0;

        const badge = document.createElement("span");
        badge.className = "k2-count";
        badge.textContent = count;
        button.appendChild(badge);
    });

    // Блоки для пустых результатов
    panels.forEach(panel => {
        const empty = document.createElement("div");
        empty.className = "k2-empty";
        empty.textContent = "По вашему запросу ничего не найдено";
        panel.querySelector(".products")?.after(empty);
    });

    function searchProducts() {
        const query = search.value.trim().toLocaleLowerCase("ru");
        let total = 0;
        const matchedPanels = [];

        products.forEach(product => {
            const text = product.textContent.toLocaleLowerCase("ru");
            const matched = !query || text.includes(query);

            product.classList.toggle("k2-hidden", !matched);

            if (matched && query) {
                total++;
                const panel = product.closest("[data-tab-id]");
                if (panel && !matchedPanels.includes(panel)) {
                    matchedPanels.push(panel);
                }
            }
        });

        if (!query) {
            panels.forEach((panel, index) => {
                panel.classList.toggle("active", index === 0);
                panel.setAttribute("aria-hidden", String(index !== 0));
                panel.querySelector(".k2-empty")?.classList.remove("visible");
            });

            buttons.forEach((button, index) => {
                button.classList.toggle("active", index === 0);
                button.setAttribute("aria-selected", String(index === 0));
            });

            status.textContent = "Весь ассортимент Домашний вкус с душой";
            return;
        }

        panels.forEach(panel => {
            const matched = matchedPanels.includes(panel);
            panel.classList.toggle("active", matched);
            panel.setAttribute("aria-hidden", String(!matched));

            panel.querySelector(".k2-empty")?.classList.toggle(
                "visible",
                !matched && panel.querySelector(".products")
            );
        });

        buttons.forEach(button => {
            const active = matchedPanels.some(
                panel => panel.dataset.tabId === button.dataset.tabTarget
            );
            button.classList.toggle("active", active);
            button.setAttribute("aria-selected", String(active));
        });

        status.textContent = total
            ? "Найдено товаров: " + total
            : "Ничего не найдено. Попробуйте другое название.";
    }

    search.addEventListener("input", searchProducts);

    buttons.forEach(button => {
        button.addEventListener("click", () => {
            if (search.value) {
                search.value = "";
                products.forEach(p => p.classList.remove("k2-hidden"));
                status.textContent = "Весь ассортимент Домашний вкус с душой";
            }
        });
    });

    // Индикатор прокрутки
    const progress = document.createElement("div");
    progress.className = "k2-progress";
    progress.setAttribute("aria-hidden", "true");
    document.body.appendChild(progress);

    // Кнопка наверх
    const top = document.createElement("button");
    top.className = "k2-top";
    top.type = "button";
    top.textContent = "↑";
    top.setAttribute("aria-label", "Вернуться наверх");
    document.body.appendChild(top);

    top.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
    });

    function updateScroll() {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        const percent = max > 0 ? (window.scrollY / max) * 100 : 0;
        progress.style.width = percent + "%";
        top.classList.toggle("visible", window.scrollY > 450);
    }

    window.addEventListener("scroll", updateScroll, { passive: true });
    updateScroll();

    // Мобильная панель заказа
    const mobile = document.createElement("div");
    mobile.className = "k2-mobile-order";
    mobile.innerHTML =
        '<a href="https://vk.ru/id310896404" target="_blank" rel="noopener">' +
        'Заказать в ВКонтакте</a>';
    document.body.appendChild(mobile);

    console.info("KARAPET UPGRADE 2.0 loaded");
})();
