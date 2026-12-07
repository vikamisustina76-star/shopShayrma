(() => {
  "use strict";

  function addFoodPhotos() {
    const products = document.querySelectorAll(".product");

    products.forEach(product => {
      if (product.querySelector(".home-food-photo")) return;

      const name = (product.querySelector("span")?.textContent ||
                    product.textContent || "").toLowerCase();

      let photo = "assets/home-food.jpg";

      if (/шаурм|шаверм|лаваш|донер/.test(name)) {
        photo = "assets/home-shawarma.jpg";
      } else if (/шашлык|грил|мангал|люля|мяс|куриц/.test(name)) {
        photo = "assets/home-grill.jpg";
      }

      const img = document.createElement("img");
      img.className = "home-food-photo";
      img.src = photo;
      img.alt = "Домашнее блюдо";
      img.loading = "lazy";
      img.decoding = "async";
      img.onerror = () => { img.style.display = "none"; };

      product.insertBefore(img, product.firstChild);
    });
  }

  function removeOldCartElements() {
    [
      "k3-cart-fab",
      "k3-overlay",
      "k3-open-cart",
      "k3-cart-overlay"
    ].forEach(id => document.getElementById(id)?.remove());
  }

  function init() {
    addFoodPhotos();
    removeOldCartElements();
    console.log("[HOME DESIGN] Готово");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
