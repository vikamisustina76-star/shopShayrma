(() => {
    "use strict";

    const $ = (selector) => document.querySelector(selector);
    const $$ = (selector) => [...document.querySelectorAll(selector)];

    // Вкладки каталога
    const tabs = $$(".tab-button");
    const panels = $$(".tab-panel");

    function activateTab(id) {
        tabs.forEach(tab => tab.classList.toggle("active", tab.dataset.tabTarget === id));
        panels.forEach(panel => panel.classList.toggle("active", panel.dataset.tabId === id));
    }

    tabs.forEach(tab => tab.addEventListener("click", () => activateTab(tab.dataset.tabTarget)));
    activateTab("1");

    // Добавляем кнопки к товарам с известной ценой
    const products = [];
    $$(".tab-panel .product").forEach((element, index) => {
        const nameElement = element.querySelector("span:not(.price)");
        const priceElement = element.querySelector(".price");
        if (!nameElement || !priceElement) return;

        const name = nameElement.textContent.trim();
        const priceText = priceElement.textContent.trim();
        const match = priceText.replace(/\s/g, "").match(/(\d+(?:[.,]\d+)?)/);
        if (!match) return;

        const price = Number(match[1].replace(",", "."));
        if (!Number.isFinite(price) || price <= 0) return;

        const unit = /кг/i.test(priceText) ? " / кг" : "";
        const id = "product-" + index;
        products.push({ id, name, price, unit });

        const button = document.createElement("button");
        button.type = "button";
        button.className = "add-cart";
        button.textContent = "＋ В корзину";
        button.addEventListener("click", () => addItem(id));
        element.appendChild(button);
    });

    // Одна корзина
    let cart = {};
    try {
        cart = JSON.parse(localStorage.getItem("homeKitchenCart") || "{}") || {};
    } catch {
        cart = {};
    }

    const drawer = $("#cart-drawer");
    const backdrop = $("#cart-backdrop");

    function saveCart() {
        localStorage.setItem("homeKitchenCart", JSON.stringify(cart));
        renderCart();
    }

    function addItem(id) {
        cart[id] = (cart[id] || 0) + 1;
        saveCart();
        openCart();
    }

    function changeItem(id, amount) {
        cart[id] = (cart[id] || 0) + amount;
        if (cart[id] <= 0) delete cart[id];
        saveCart();
    }

    function renderCart() {
        const container = $("#cart-items");
        container.replaceChildren();
        let count = 0;
        let total = 0;

        products.forEach(product => {
            const quantity = Number(cart[product.id] || 0);
            if (quantity <= 0) return;
            count += quantity;
            total += product.price * quantity;

            const line = document.createElement("div");
            line.className = "cart-line";

            const info = document.createElement("div");
            const title = document.createElement("strong");
            title.textContent = product.name;
            const sub = document.createElement("small");
            sub.textContent = product.price.toLocaleString("ru-RU") + " ₽" + product.unit;
            info.append(title, sub);

            const controls = document.createElement("div");
            controls.className = "quantity";

            const minus = document.createElement("button");
            minus.type = "button";
            minus.textContent = "−";
            minus.setAttribute("aria-label", "Уменьшить количество");
            minus.addEventListener("click", () => changeItem(product.id, -1));

            const qty = document.createElement("span");
            qty.textContent = quantity;

            const plus = document.createElement("button");
            plus.type = "button";
            plus.textContent = "+";
            plus.setAttribute("aria-label", "Увеличить количество");
            plus.addEventListener("click", () => changeItem(product.id, 1));

            controls.append(minus, qty, plus);
            line.append(info, controls);
            container.append(line);
        });

        if (!count) {
            const empty = document.createElement("p");
            empty.className = "empty-cart";
            empty.textContent = "Пока здесь пусто. Добавьте что-нибудь вкусное!";
            container.append(empty);
        }

        $("#cart-count").textContent = count;
        $("#cart-total").textContent = total.toLocaleString("ru-RU") + " ₽";
    }

    function openCart() {
        drawer.classList.add("open");
        backdrop.classList.add("open");
        drawer.setAttribute("aria-hidden", "false");
    }

    function closeCart() {
        drawer.classList.remove("open");
        backdrop.classList.remove("open");
        drawer.setAttribute("aria-hidden", "true");
    }

    $("#cart-open").addEventListener("click", openCart);
    $("#cart-close").addEventListener("click", closeCart);
    backdrop.addEventListener("click", closeCart);
    document.addEventListener("keydown", event => {
        if (event.key === "Escape") closeCart();
    });

    // Минимальная дата самовывоза — сегодня
    const dateInput = $("#pickup-date");
    const today = new Date();
    const localDate = new Date(today.getTime() - today.getTimezoneOffset() * 60000)
        .toISOString().slice(0, 10);
    dateInput.min = localDate;

    // Онлайн-оформление заказа
    $("#order-form").addEventListener("submit", async event => {
        event.preventDefault();

        const chosen = products.filter(product => Number(cart[product.id] || 0) > 0);
        if (!chosen.length) {
            alert("Корзина пока пустая.");
            return;
        }

        const name = $("#customer-name").value.trim();
        const phone = $("#customer-phone").value.trim();
        const date = dateInput.value;
        const time = $("#pickup-time").value;

        if (!name || !phone || !date || !time) {
            alert("Заполните все поля заказа.");
            return;
        }

        const lines = chosen.map(product => {
            const quantity = Number(cart[product.id]);
            const sum = product.price * quantity;
            return `${product.name} — ${quantity} × ${product.price} ₽${product.unit} = ${sum} ₽`;
        });

        const total = chosen.reduce((sum, product) =>
            sum + product.price * Number(cart[product.id]), 0);

        const message = [
            "Здравствуйте! Хочу оформить заказ на самовывоз.",
            "",
            ...lines,
            "",
            `Итого: ${total} ₽`,
            `Имя: ${name}`,
            `Телефон: ${phone}`,
            `Дата самовывоза: ${date}`,
            `Время самовывоза: ${time}`,
            "Адрес: микрорайон Чкаловский, 46а",
            "",
            "Прошу подтвердить заказ."
        ].join("\n");

        $("#order-message").value = message;
        $("#copy-order").disabled = false;

        const submitButton = event.currentTarget.querySelector('[type="submit"]');
        const originalText = submitButton.textContent;
        submitButton.disabled = true;
        submitButton.textContent = "Отправляем заказ...";

        try {
            const items = {};
            chosen.forEach(product => {
                items[product.id] = Number(cart[product.id]);
            });

            const response = await fetch("https://worker.vikamisustina76.workers.dev/api/orders", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    name,
                    phone,
                    pickupDate: date,
                    pickupTime: time,
                    items
                })
            });

            let result;
            try {
                result = await response.json();
            } catch {
                throw new Error("Сервер вернул некорректный ответ.");
            }

            if (!response.ok || !result.id) {
                throw new Error(result.error || "Не удалось создать заказ.");
            }

            if (!window.HomeKitchenPayment) {
                throw new Error("Не загружен модуль отображения заказа.");
            }

            window.HomeKitchenPayment.show(result, message);

        } catch (error) {
            console.error("Ошибка оформления заказа:", error);
            alert(
                "Не удалось отправить заказ в систему.\n\n" +
                (error.message || "Проверьте, запущен ли Worker.") +
                "\n\nТекст заказа сохранён ниже. Можно скопировать его и отправить через ВКонтакте."
            );
            $("#order-message").scrollIntoView({
                behavior: "smooth",
                block: "nearest"
            });
        } finally {
            submitButton.disabled = false;
            submitButton.textContent = originalText;
        }
    });
    $("#copy-order").addEventListener("click", async () => {
        const message = $("#order-message").value;
        if (!message) return;

        try {
            await navigator.clipboard.writeText(message);
            $("#copy-order").textContent = "Скопировано!";
        } catch {
            $("#order-message").focus();
            $("#order-message").select();
            alert("Выделите текст заказа и скопируйте его вручную.");
        }
    });

    renderCart();
})();

