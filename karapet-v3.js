(() => {
"use strict";

const VK = "https://vk.ru/id310896404";
const ADDRESS = "мкр. Чкаловский, 46А";
const PHONE = "+7 908 027-70-31";
const DELIVERY_PRICE = 350;
const FREE_FROM = 4000;
const money = n => new Intl.NumberFormat("ru-RU").format(n) + " ₽";
const safe = s => String(s || "").replace(/[<>]/g, "");

function getProducts() {
  return [...document.querySelectorAll(".product")].map((el, i) => {
    const nameNode = el.querySelector(".product-name,.product-title,h3,h4");
    const priceNode = el.querySelector(".price,.product-price,[class*='price']");
    let name = nameNode?.innerText?.trim() || "";
    const raw = priceNode?.innerText || el.innerText || "";
    if (!name) {
      name = (el.innerText || "").split("\n")
        .map(x => x.trim())
        .find(x => x && !/₽|руб|^\d+$|добавить/i.test(x)) || ("Блюдо " + (i + 1));
    }
    const match = raw.match(/(\d[\d\s]*)\s*(?:₽|руб)/i);
    const price = match ? Number(match[1].replace(/\s/g, "")) : null;
    return { id: "p" + i, name: name.trim(), price, el };
  });
}

function addSections() {
  if (document.getElementById("k3-home")) return;
  const tabs = document.querySelector("#karapet-tabs") ||
    document.querySelector(".tabs") ||
    document.querySelector(".tab-buttons");
  const home = document.createElement("section");
  home.className = "k3-section";
  home.id = "k3-home";
  home.innerHTML = `
    <span class="k3-tag">KARAPET • WOOD & FIRE</span>
    <h2 class="k3-heading">Вкус, который хочется повторить</h2>
    <p class="k3-subtitle">Шаурма, шашлык, блюда на гриле и домашняя кухня. Готовим на заказ с заботой о вкусе.</p>
    <div class="k3-actions">
      <a class="k3-btn" href="#karapet-tabs">Посмотреть меню</a>
      <button class="k3-btn secondary" id="k3-open-cart">Открыть корзину</button>
    </div>
    <div class="k3-grid">
      <div class="k3-tile"><strong>Свежеприготовленные блюда</strong><span>Готовим после оформления заказа.</span></div>
      <div class="k3-tile"><strong>Доставка</strong><span>350 ₽ до 4000 ₽, бесплатно от 4000 ₽.</span></div>
      <div class="k3-tile"><strong>Домашняя кухня</strong><span>Шаурма, шашлык, гриль и домашние полуфабрикаты.</span></div>
    </div>
  `;

  const popular = document.createElement("section");
  popular.className = "k3-section";
  popular.id = "k3-popular";
  popular.innerHTML = `
    <h2 class="k3-heading">Популярное меню</h2>
    <p class="k3-subtitle">Подборка блюд из нашего меню. Добавляйте понравившееся в корзину.</p>
    <div class="k3-grid" id="k3-popular-list"></div>
  `;

  const promos = document.createElement("section");
  promos.className = "k3-section";
  promos.id = "k3-promos";
  promos.innerHTML = `
    <h2 class="k3-heading">Специальные предложения</h2>
    <div class="k3-grid">
      <div class="k3-tile"><strong>Бесплатная доставка</strong><span>При заказе от 4000 ₽.</span></div>
      <div class="k3-tile"><strong>Приготовление на заказ</strong><span>Уточняйте наличие и время приготовления при оформлении.</span></div>
      <div class="k3-tile"><strong>Новости и предложения</strong><span>Следите за обновлениями заведения во ВКонтакте.</span><p><a class="k3-btn secondary" href="${VK}" target="_blank" rel="noopener">Открыть VK</a></p></div>
    </div>
  `;

  const favorites = document.createElement("section");
  favorites.className = "k3-section";
  favorites.id = "k3-favorites";
  favorites.innerHTML = `
    <h2 class="k3-heading">Избранное ♥</h2>
    <p class="k3-subtitle">Ваши любимые блюда сохраняются на этом устройстве.</p>
    <div class="k3-grid" id="k3-fav-list"><p class="k3-empty">Пока ничего не добавлено.</p></div>
  `;

  const info = document.createElement("section");
  info.className = "k3-section";
  info.id = "k3-info";
  info.innerHTML = `
    <h2 class="k3-heading">Информация о заведении</h2>
    <div class="k3-grid">
      <div class="k3-tile"><strong>Адрес</strong><span>${ADDRESS}</span></div>
      <div class="k3-tile"><strong>Телефон</strong><a href="tel:+79080277031">${PHONE}</a></div>
      <div class="k3-tile"><strong>График работы</strong><span>Уточняется. Пожалуйста, свяжитесь с заведением.</span></div>
      <div class="k3-tile"><strong>Доставка</strong><span>350 ₽ при заказе до 4000 ₽. От 4000 ₽ — бесплатно.</span></div>
    </div>
    <div class="k3-actions">
      <a class="k3-btn" href="https://yandex.ru/maps/-/CXD9zQjX" target="_blank" rel="noopener">Открыть Яндекс Карты</a>
      <a class="k3-btn secondary" href="${VK}" target="_blank" rel="noopener">Страница VK</a>
    </div>
  `;

  const reviews = document.createElement("section");
  reviews.className = "k3-section";
  reviews.id = "k3-reviews";
  reviews.innerHTML = `
    <h2 class="k3-heading">Отзывы покупателей</h2>
    <div class="k3-review-note">
      Нам важно ваше мнение. Здесь появятся отзывы покупателей после подключения проверенного источника отзывов.
      <br><br>Пока вы можете перейти на страницу заведения и оставить свой отзыв там.
    </div>
    <div class="k3-actions"><a class="k3-btn" href="${VK}" target="_blank" rel="noopener">Перейти на страницу заведения</a></div>
  `;

  const anchor = tabs || document.querySelector("main") || document.body;
  anchor.parentNode.insertBefore(home, anchor);
  anchor.parentNode.insertBefore(popular, anchor);
  anchor.parentNode.insertBefore(promos, anchor);
  const footer = document.querySelector("footer");
  const end = footer || document.body;
  end.parentNode.insertBefore(favorites, end);
  end.parentNode.insertBefore(reviews, end);
  end.parentNode.insertBefore(info, end);
}

function readStore(key) {
  try { return JSON.parse(localStorage.getItem(key) || "[]"); }
  catch (_) { return []; }
}
function writeStore(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); }
  catch (_) {}
}

let products = [];
let cart = readStore("karapet_cart_v3");
let favs = readStore("karapet_favs_v3");

function currentProduct(id) { return products.find(p => p.id === id); }
function cartCount() { return cart.reduce((s, x) => s + x.qty, 0); }
function cartSubtotal() {
  return cart.reduce((sum, item) => {
    const p = currentProduct(item.id);
    return sum + (p && p.price != null ? p.price * item.qty : 0);
  }, 0);
}
function hasUnknownPrices() {
  return cart.some(item => {
    const p = currentProduct(item.id);
    return !p || p.price == null;
  });
}
function addToCart(id) {
  const item = cart.find(x => x.id === id);
  if (item) item.qty++;
  else cart.push({ id, qty: 1 });
  saveCart(); renderCart();
}
function saveCart() { writeStore("karapet_cart_v3", cart); }
function saveFavs() { writeStore("karapet_favs_v3", favs); renderFavorites(); }

function buildCart() {
  if (document.getElementById("k3-overlay")) return;
  const fab = document.createElement("button");
  fab.id = "k3-cart-fab";
  fab.innerHTML = `Корзина <span id="k3-cart-count">0</span>`;
  document.body.appendChild(fab);

  const overlay = document.createElement("div");
  overlay.id = "k3-overlay";
  overlay.innerHTML = `
    <div id="k3-drawer" role="dialog" aria-modal="true" aria-label="Корзина заказов">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:12px">
        <h2 class="k3-heading">Ваш заказ</h2>
        <button class="k3-small-btn" id="k3-close">Закрыть ✕</button>
      </div>
      <div id="k3-cart-items"></div>
      <div id="k3-cart-summary"></div>
      <label>Ваше имя (необязательно)<input class="k3-field" id="k3-customer" placeholder="Как к вам обращаться?"></label>
      <label>Комментарий к заказу<textarea class="k3-field" id="k3-comment" rows="3" placeholder="Адрес доставки, пожелания..."></textarea></label>
      <button class="k3-btn" id="k3-order">Сформировать заказ для VK</button>
      <p class="k3-subtitle">Заказ не отправляется автоматически. Скопируйте текст и отправьте его заведению через VK.</p>
    </div>`;
  document.body.appendChild(overlay);

  fab.addEventListener("click", () => { overlay.classList.add("open"); renderCart(); });
  document.getElementById("k3-open-cart")?.addEventListener("click", () => {
    overlay.classList.add("open"); renderCart();
  });
  document.getElementById("k3-close").addEventListener("click", () => overlay.classList.remove("open"));
  overlay.addEventListener("click", e => { if (e.target === overlay) overlay.classList.remove("open"); });
  document.getElementById("k3-order").addEventListener("click", makeOrder);
}

function renderCart() {
  const count = document.getElementById("k3-cart-count");
  if (count) count.textContent = cartCount();
  const list = document.getElementById("k3-cart-items");
  const summary = document.getElementById("k3-cart-summary");
  if (!list || !summary) return;

  if (!cart.length) {
    list.innerHTML = '<p class="k3-empty">Корзина пока пустая. Добавьте блюда из меню.</p>';
    summary.innerHTML = "";
    return;
  }

  list.innerHTML = cart.map(item => {
    const p = currentProduct(item.id);
    if (!p) return "";
    return `<div class="k3-cart-row">
      <div><strong>${safe(p.name)}</strong><div class="k3-subtitle">${p.price == null ? "Цена уточняется" : money(p.price)}</div>
      <div class="k3-qty">
        <button data-qty="-1" data-id="${p.id}">−</button>
        <span>${item.qty}</span>
        <button data-qty="1" data-id="${p.id}">+</button>
        <button data-remove="${p.id}" class="k3-small-btn">Удалить</button>
      </div></div>
      <strong>${p.price == null ? "—" : money(p.price * item.qty)}</strong>
    </div>`;
  }).join("");

  const subtotal = cartSubtotal();
  const delivery = subtotal >= FREE_FROM ? 0 : DELIVERY_PRICE;
  const unknown = hasUnknownPrices();
  summary.innerHTML = `
    <div style="padding:18px 0">
      <p>Товары: <strong>${money(subtotal)}${unknown ? " + товары с уточняемой ценой" : ""}</strong></p>
      <p>Доставка: <strong>${unknown ? "уточняется после подтверждения состава заказа" : delivery === 0 ? "Бесплатно" : money(delivery)}</strong></p>
      <p class="k3-total">Итого: ${unknown ? "предварительно " : ""}${money(subtotal + (unknown ? 0 : delivery))}</p>
      ${subtotal < FREE_FROM ? `<p class="k3-subtitle">До бесплатной доставки осталось ${money(FREE_FROM - subtotal)}.</p>` : `<p class="k3-subtitle">Доставка бесплатная.</p>`}
      ${unknown ? '<p class="k3-subtitle">В корзине есть товары без указанной цены. Итог и стоимость доставки нужно подтвердить у заведения.</p>' : ""}
    </div>`;
  list.querySelectorAll("[data-qty]").forEach(btn => btn.addEventListener("click", () => {
    const item = cart.find(x => x.id === btn.dataset.id);
    if (!item) return;
    item.qty += Number(btn.dataset.qty);
    if (item.qty <= 0) cart = cart.filter(x => x.id !== btn.dataset.id);
    saveCart(); renderCart();
  }));
  list.querySelectorAll("[data-remove]").forEach(btn => btn.addEventListener("click", () => {
    cart = cart.filter(x => x.id !== btn.dataset.remove);
    saveCart(); renderCart();
  }));
}

function makeOrder() {
  if (!cart.length) { alert("Корзина пуста."); return; }
  const lines = cart.map(item => {
    const p = currentProduct(item.id);
    if (!p) return "";
    return `${p.name} × ${item.qty} — ${p.price == null ? "цена уточняется" : money(p.price * item.qty)}`;
  }).filter(Boolean);
  const subtotal = cartSubtotal();
  const unknown = hasUnknownPrices();
  const delivery = subtotal >= FREE_FROM ? 0 : DELIVERY_PRICE;
  const customer = document.getElementById("k3-customer").value.trim();
  const comment = document.getElementById("k3-comment").value.trim();
  const text = [
    "Здравствуйте! Хочу оформить заказ в Домашний вкус с душой.",
    customer ? "Имя: " + customer : "",
    "",
    ...lines,
    "",
    "Стоимость товаров: " + money(subtotal),
    "Доставка: " + (unknown ? "уточняется" : delivery === 0 ? "бесплатно" : money(delivery)),
    "Итого: " + (unknown ? "требует уточнения" : money(subtotal + delivery)),
    comment ? "Комментарий: " + comment : "",
    "Адрес заведения: " + ADDRESS
  ].filter(x => x !== "").join("\n");

  const fallback = () => {
    const area = document.createElement("textarea");
    area.value = text;
    area.className = "k3-field";
    area.rows = 8;
    document.getElementById("k3-cart-summary").appendChild(area);
    area.select();
    try { document.execCommand("copy"); } catch (_) {}
    alert("Текст заказа подготовлен. Если он не скопировался автоматически, скопируйте его из поля.");
    window.open(VK, "_blank", "noopener");
  };

  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(text).then(() => {
      alert("Текст заказа скопирован. Сейчас откроется VK — вставьте сообщение в переписку с заведением.");
      window.open(VK, "_blank", "noopener");
    }).catch(fallback);
  } else fallback();
}

function renderFavorites() {
  const box = document.getElementById("k3-fav-list");
  if (!box) return;
  const selected = favs.map(id => currentProduct(id)).filter(Boolean);
  if (!selected.length) {
    box.innerHTML = '<p class="k3-empty">Пока ничего не добавлено. Нажмите ♥ на карточке блюда.</p>';
    return;
  }
  box.innerHTML = selected.map(p => `
    <div class="k3-fav-card"><strong>${safe(p.name)}</strong>
    <div class="k3-subtitle">${p.price == null ? "Цена уточняется" : money(p.price)}</div>
    <button class="k3-small-btn" data-fav-add="${p.id}">В корзину</button>
    <button class="k3-small-btn" data-fav-remove="${p.id}">Убрать ♥</button></div>
  `).join("");
  box.querySelectorAll("[data-fav-add]").forEach(b => b.addEventListener("click", () => addToCart(b.dataset.favAdd)));
  box.querySelectorAll("[data-fav-remove]").forEach(b => b.addEventListener("click", () => {
    favs = favs.filter(id => id !== b.dataset.favRemove); saveFavs();
  }));
}

function decorateProducts() {
  products = getProducts();
  products.forEach(p => {
    if (p.el.querySelector(".k3-product-actions")) return;
    const actions = document.createElement("div");
    actions.className = "k3-product-actions";
    const fav = document.createElement("button");
    fav.className = "k3-small-btn k3-heart" + (favs.includes(p.id) ? " active" : "");
    fav.textContent = favs.includes(p.id) ? "♥ В избранном" : "♡ В избранное";
    fav.addEventListener("click", () => {
      if (favs.includes(p.id)) favs = favs.filter(id => id !== p.id);
      else favs.push(p.id);
      saveFavs();
      fav.classList.toggle("active", favs.includes(p.id));
      fav.textContent = favs.includes(p.id) ? "♥ В избранном" : "♡ В избранное";
    });
    const add = document.createElement("button");
    add.className = "k3-small-btn";
    add.textContent = "＋ В корзину";
    add.addEventListener("click", () => addToCart(p.id));
    actions.append(fav, add);
    p.el.appendChild(actions);
  });

  const popular = document.getElementById("k3-popular-list");
  if (popular) {
    const picks = products.slice(0, 4);
    popular.innerHTML = picks.length ? picks.map(p => `
      <div class="k3-tile"><span class="k3-tag">Рекомендуем посмотреть</span>
      <strong>${safe(p.name)}</strong>
      <span>${p.price == null ? "Цена уточняется" : money(p.price)}</span>
      <p><button class="k3-small-btn" data-pop-add="${p.id}">Добавить в корзину</button></p></div>
    `).join("") : '<p class="k3-empty">Каталог пока не найден.</p>';
    popular.querySelectorAll("[data-pop-add]").forEach(b => b.addEventListener("click", () => addToCart(b.dataset.popAdd)));
  }
}

function addProgress() {
  if (document.querySelector(".k3-progress")) return;
  const bar = document.createElement("div");
  bar.className = "k3-progress";
  document.body.appendChild(bar);
  window.addEventListener("scroll", () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.width = (max > 0 ? window.scrollY / max * 100 : 0) + "%";
  }, { passive: true });
}

function init() {
  addSections();
  buildCart();
  decorateProducts();
  renderFavorites();
  renderCart();
  addProgress();
  document.querySelectorAll('a[href="#karapet-tabs"]').forEach(a => {
    a.addEventListener("click", () => {
      const target = document.querySelector("#karapet-tabs,.tabs,.tab-buttons");
      target?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });
}

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
else init();
})();
