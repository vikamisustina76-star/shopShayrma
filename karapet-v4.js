(() => {
"use strict";

const config = window.KARAPET_OPTIONS || { sauces: [], extras: [] };
const money = n => new Intl.NumberFormat("ru-RU").format(n) + " ₽";
const escapeHTML = value => String(value ?? "").replace(/[&<>"']/g, c => ({
    "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"
}[c]));

const products = [...document.querySelectorAll(".product")].map((el, i) => {
    const spans = [...el.querySelectorAll("span")];
    const name = (spans.find(s => !s.classList.contains("price"))?.textContent || el.textContent).trim();
    const priceText = el.querySelector(".price")?.textContent || "";
    const match = priceText.replace(/\s/g, "").match(/(\d+(?:[.,]\d+)?)/);
    const panel = el.closest("[data-tab-id]");
    const categoryId = panel?.getAttribute("data-tab-id") || "";
    const categoryName = panel?.querySelector("h2")?.textContent?.trim() || "Меню";

    return {
        id: "kp4-" + i,
        el,
        name,
        price: match ? Number(match[1].replace(",", ".")) : null,
        priceText,
        categoryId,
        categoryName
    };
});

if (!products.length) {
    console.warn(": товары не найдены.");
    return;
}

let cart = [];
try { cart = JSON.parse(localStorage.getItem("karapet_cart_v4") || "[]"); }
catch (_) { cart = []; }

const categories = [...new Map(products.map(p => [p.categoryId, p.categoryName])).entries()];

const style = document.createElement("style");
style.textContent = `
#kp4-tools{background:#21170f;border:1px solid #76502d;border-radius:15px;padding:18px;margin:18px 0;color:#f5e8d2}
#kp4-tools h2{margin:0 0 14px;color:#e4b46c}
.kp4-controls{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px}
.kp4-controls input,.kp4-controls select,.kp4-modal input,.kp4-modal textarea,.kp4-modal select{width:100%;box-sizing:border-box;background:#120e0a;color:#fff;border:1px solid #76502d;border-radius:9px;padding:12px}
.kp4-btn{background:#a96d32;color:#fff;border:0;border-radius:9px;padding:10px 14px;cursor:pointer;font-weight:700}
.kp4-btn:hover{filter:brightness(1.15)}
.kp4-btn.secondary{background:#493321}
.kp4-product-actions{display:flex;flex-wrap:wrap;gap:7px;margin-top:10px}
.kp4-product-actions button{font-size:13px}
.kp4-modal{position:fixed;inset:0;background:#000b;z-index:99999;display:none;align-items:center;justify-content:center;padding:15px}
.kp4-modal.open{display:flex}
.kp4-dialog{width:min(520px,100%);max-height:88vh;overflow:auto;background:#21170f;color:#f5e8d2;border:1px solid #a96d32;border-radius:16px;padding:20px;box-sizing:border-box}
.kp4-dialog h2{color:#e4b46c;margin-top:0}
.kp4-dialog label{display:block;margin:12px 0 6px}
.kp4-dialog .kp4-check{display:flex;align-items:center;gap:9px;margin:9px 0}
.kp4-dialog .kp4-check input{width:auto}
.kp4-close{float:right;background:none;color:white;border:0;font-size:24px;cursor:pointer}
#kp4-cart-button{position:fixed;right:18px;bottom:18px;z-index:9998;box-shadow:0 4px 20px #0008}
#kp4-cart-list{margin:12px 0}
.kp4-cart-item{border-bottom:1px solid #76502d;padding:12px 0}
.kp4-muted{opacity:.75;font-size:13px}
.kp4-status{display:flex;flex-wrap:wrap;gap:8px;margin:14px 0}
.kp4-status span{padding:9px;border:1px solid #76502d;border-radius:8px;font-size:12px}
.kp4-status span:first-child{background:#594027}
.kp4-hidden{display:none!important}
@media(max-width:600px){#kp4-cart-button{right:12px;bottom:12px}.kp4-dialog{padding:15px}}
`;
document.head.appendChild(style);

function addProductButtons() {
    products.forEach(p => {
        if (p.el.querySelector(".kp4-product-actions")) return;
        const actions = document.createElement("div");
        actions.className = "kp4-product-actions";
        actions.innerHTML = `
            <button class="kp4-btn secondary" type="button" data-view="${p.id}">Состав / просмотр</button>
            <button class="kp4-btn" type="button" data-build="${p.id}">Выбрать блюдо</button>
        `;
        p.el.appendChild(actions);
    });
}
addProductButtons();

function productById(id) { return products.find(p => p.id === id); }

function viewProduct(p) {
    openModal(`
        <h2>${escapeHTML(p.name)}</h2>
        <p>Категория: ${escapeHTML(p.categoryName)}</p>
        <p>Цена: <strong>${p.price === null ? "Уточняется" : money(p.price)}</strong></p>
        <p>Состав: уточняется у заведения.</p>
        <p class="kp4-muted">Информация о составе появится после заполнения карточки блюда.</p>
        <button class="kp4-btn" data-modal-build="${p.id}">Настроить блюдо</button>
    `);
}

function optionMarkup(type, items) {
    if (!items.length) return `<p class="kp4-muted">Пока не добавлено. Список можно заполнить в karapet-options.js.</p>`;
    return items.map((item,i) => `
        <label class="kp4-check">
        <input type="checkbox" data-option-type="${type}" data-option-index="${i}">
        <span>${escapeHTML(item.name)} — ${Number.isFinite(Number(item.price)) ? money(Number(item.price)) : "цена уточняется"}</span>
        </label>
    `).join("");
}

function buildProduct(p) {
    openModal(`
        <h2>Конструктор блюда</h2>
        <strong>${escapeHTML(p.name)}</strong>
        <p>Цена блюда: ${p.price === null ? "уточняется" : money(p.price)}</p>
        <label>Соусы</label>
        ${optionMarkup("sauce", config.sauces || [])}
        <label>Дополнительные ингредиенты</label>
        ${optionMarkup("extra", config.extras || [])}
        <label>Комментарий к блюду</label>
        <textarea id="kp4-comment" rows="3" maxlength="300" placeholder="Например: без лука"></textarea>
        <p id="kp4-preview-price">Стоимость: ${p.price === null ? "уточняется" : money(p.price)}</p>
        <button class="kp4-btn" id="kp4-add-to-cart" type="button">Добавить в корзину</button>
    `);

    const dialog = modal.querySelector(".kp4-dialog");
    const calculate = () => {
        const selected = [...dialog.querySelectorAll("[data-option-type]:checked")];
        let extras = 0, unknown = false;
        selected.forEach(input => {
            const list = input.dataset.optionType === "sauce" ? config.sauces : config.extras;
            const item = list[Number(input.dataset.optionIndex)];
            if (Number.isFinite(Number(item?.price))) extras += Number(item.price);
            else unknown = true;
        });
        const baseUnknown = p.price === null;
        dialog.querySelector("#kp4-preview-price").textContent =
            "Стоимость: " + (baseUnknown || unknown ? "уточняется" : money(p.price + extras));
        return { selected, extras, unknown };
    };
    dialog.querySelectorAll("[data-option-type]").forEach(input => input.addEventListener("change", calculate));

    dialog.querySelector("#kp4-add-to-cart").addEventListener("click", () => {
        const result = calculate();
        const chosen = result.selected.map(input => {
            const list = input.dataset.optionType === "sauce" ? config.sauces : config.extras;
            const item = list[Number(input.dataset.optionIndex)];
            return {
                type: input.dataset.optionType,
                name: item.name,
                price: Number.isFinite(Number(item.price)) ? Number(item.price) : null
            };
        });

        cart.push({
            id: p.id + "-" + Date.now() + "-" + Math.random().toString(36).slice(2,7),
            productId: p.id,
            name: p.name,
            basePrice: p.price,
            options: chosen,
            comment: dialog.querySelector("#kp4-comment").value.trim(),
            qty: 1
        });
        saveCart();
        closeModal();
        renderCart();
        alert("Блюдо добавлено в корзину.");
    });
}

function saveCart() {
    localStorage.setItem("karapet_cart_v4", JSON.stringify(cart));
}

function itemPrice(item) {
    if (item.basePrice === null) return null;
    let total = Number(item.basePrice);
    for (const option of item.options || []) {
        if (option.price === null) return null;
        total += Number(option.price);
    }
    return total;
}

function renderCart() {
    const list = document.getElementById("kp4-cart-list");
    const summary = document.getElementById("kp4-cart-summary");
    if (!list || !summary) return;

    list.innerHTML = cart.length ? cart.map(item => {
        const price = itemPrice(item);
        return `<div class="kp4-cart-item">
            <strong>${escapeHTML(item.name)}</strong>
            <div class="kp4-quantity">
              <button type="button" data-qty="-1" data-id="${escapeHTML(item.id)}">−</button>
              <span>${item.qty}</span>
              <button type="button" data-qty="1" data-id="${escapeHTML(item.id)}">+</button>
            </div>
            <p>${(item.options || []).map(o => escapeHTML(o.name)).join(", ") || "Без добавок"}</p>
            ${item.comment ? `<p>Комментарий: ${escapeHTML(item.comment)}</p>` : ""}
            <p>${price === null ? "Цена уточняется" : money(price * item.qty)}</p>
            <button class="kp4-btn secondary" data-remove="${escapeHTML(item.id)}">Удалить</button>
        </div>`;
    }).join("") : "<p>Корзина пока пустая.</p>";

    const unknown = cart.some(item => itemPrice(item) === null);
    const subtotal = cart.reduce((sum,item) => sum + (itemPrice(item) === null ? 0 : itemPrice(item) * item.qty),0);
    const delivery = unknown ? null : (subtotal >= 4000 ? 0 : 350);

    summary.innerHTML = `
        <p>Товары: ${money(subtotal)}${unknown ? " + позиции с уточняемой ценой" : ""}</p>
        <p>Доставка: ${delivery === null ? "уточняется" : delivery === 0 ? "бесплатно" : money(delivery)}</p>
        <h3>Итого: ${unknown ? "требуется подтверждение" : money(subtotal + delivery)}</h3>
        <p class="kp4-muted">До бесплатной доставки от 4 000 ₽. Заказ готовится после согласования с заведением.</p>
        <div class="kp4-checkout-fields">
          <label>Ваше имя
            <input id="kp4-customer-name" maxlength="80" placeholder="Как к вам обращаться">
          </label>
          <label>Телефон для связи
            <input id="kp4-customer-phone" type="tel" maxlength="30" placeholder="+7 ...">
          </label>
          <label>Получение заказа
            <select id="kp4-order-type">
              <option value="Доставка">Доставка</option>
              <option value="Самовывоз">Самовывоз</option>
            </select>
          </label>
          <label>Адрес доставки
            <input id="kp4-customer-address" maxlength="200" placeholder="Улица, дом, квартира">
          </label>
          <label>Комментарий к заказу
            <textarea id="kp4-customer-comment" maxlength="500" placeholder="Пожелания к заказу"></textarea>
          </label>
        </div>
        <button class="kp4-btn" id="kp4-checkout">Подготовить заказ</button>
    `;

    list.querySelectorAll("[data-remove]").forEach(button => {
        button.addEventListener("click", () => {
            cart = cart.filter(item => item.id !== button.dataset.remove);
            saveCart();
            renderCart();
        });
    });

    list.querySelectorAll("[data-qty]").forEach(button => {
        button.addEventListener("click", () => {
            const item = cart.find(x => x.id === button.dataset.id);
            if (!item) return;
            item.qty = Math.max(1, Math.min(99, Number(item.qty || 1) + Number(button.dataset.qty)));
            saveCart();
            renderCart();
        });
    });

    document.getElementById("kp4-checkout").addEventListener("click", checkout);
}

function checkout() {
    if (!cart.length) return;

    const lines = cart.map(item => {
        const options = (item.options || []).map(o => o.name).join(", ");
        return `${item.name} x${item.qty}${options ? " | Добавки: " + options : ""}${item.comment ? " | Комментарий: " + item.comment : ""}`;
    });

    const unknown = cart.some(item => itemPrice(item) === null);
    const subtotal = cart.reduce((sum,item) => sum + (itemPrice(item) === null ? 0 : itemPrice(item) * item.qty),0);
    const delivery = unknown ? "уточнить" : subtotal >= 4000 ? "бесплатно" : "350 ₽";

    const customerName = document.getElementById("kp4-customer-name")?.value.trim() || "";
    const customerPhone = document.getElementById("kp4-customer-phone")?.value.trim() || "";
    const orderType = document.getElementById("kp4-order-type")?.value || "Доставка";
    const customerAddress = document.getElementById("kp4-customer-address")?.value.trim() || "";
    const customerComment = document.getElementById("kp4-customer-comment")?.value.trim() || "";

    if (!customerName || !customerPhone) {
        alert("Укажите имя и телефон для связи.");
        return;
    }
    if (orderType === "Доставка" && !customerAddress) {
        alert("Укажите адрес доставки или выберите самовывоз.");
        return;
    }

    const message = [
        "Здравствуйте! Хочу оформить заказ в «Домашний вкус. С душой.»",
        "Имя: " + customerName,
        "Телефон: " + customerPhone,
        "Получение: " + orderType,
        orderType === "Доставка" ? "Адрес: " + customerAddress : "",
        "",
        ...lines,
        "",
        "Предварительная стоимость товаров: " + money(subtotal),
        "Доставка: " + (orderType === "Самовывоз" ? "самовывоз" : delivery),
        unknown ? "Есть позиции с ценой, которую нужно уточнить." : "",
        customerComment ? "Комментарий: " + customerComment : ""
    ].filter(Boolean).join("\n");

    if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(message).catch(() => {});
    }

    openModal(`
        <h2>Заказ подготовлен</h2>
        <p>Текст заказа скопирован, если браузер разрешил копирование.</p>
        <textarea rows="9" readonly>${escapeHTML(message)}</textarea>
        <p>Отправь его заведению через VK или позвони для подтверждения.</p>
        <a class="kp4-btn" href="https://vk.ru/id310896404" target="_blank" rel="noopener">Открыть VK</a>
        <p><a href="tel:+79080277031">Позвонить: +7 908 027-70-31</a></p>
    `);
}

const cartButton = document.createElement("button");
cartButton.id = "kp4-cart-button";
cartButton.className = "kp4-btn";
cartButton.textContent = "Корзина";
document.body.appendChild(cartButton);

const cartModal = document.createElement("div");
cartModal.className = "kp4-modal";
cartModal.innerHTML = `<div class="kp4-dialog">
<button class="kp4-close" type="button">×</button>
<h2>Корзина заказов</h2>
<div id="kp4-cart-list"></div>
<div id="kp4-cart-summary"></div>
</div>`;
document.body.appendChild(cartModal);

cartButton.addEventListener("click", () => {
    cartModal.classList.add("open");
    renderCart();
});
cartModal.querySelector(".kp4-close").addEventListener("click", () => cartModal.classList.remove("open"));
cartModal.addEventListener("click", e => { if(e.target === cartModal) cartModal.classList.remove("open"); });

document.addEventListener("click", e => {
    const view = e.target.closest("[data-view]");
    const build = e.target.closest("[data-build]");
    const modalBuild = e.target.closest("[data-modal-build]");
    if (view) viewProduct(productById(view.dataset.view));
    if (build) buildProduct(productById(build.dataset.build));
    if (modalBuild) buildProduct(productById(modalBuild.dataset.modalBuild));
});

const status = document.createElement("section");
status.id = "kp4-tools";
status.innerHTML = `
<h2>Этапы обработки заказа</h2>
<p>После отправки заказа уточните его состояние у заведения.</p>
<div class="kp4-status">
<span>1. Заказ сформирован</span>
<span>2. Заказ подтверждён</span>
<span>3. Готовится</span>
<span>4. Готов к выдаче</span>
</div>
<p class="kp4-muted">Это информационная шкала, а не онлайн-отслеживание. Статус меняется только после подтверждения сотрудником.</p>
`;
const contacts = document.querySelector("footer") || document.querySelector("#contacts") || document.body;
contacts.parentNode.insertBefore(status, contacts);

updateMenu();
renderCart();

console.log(" загружен. Товаров:", products.length);
})();

