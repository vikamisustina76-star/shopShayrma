(() => {
    "use strict";

    const params = new URLSearchParams(window.location.search);

    if (params.get("cart") === "1") {
        const openCart = () => {
            const button = document.getElementById("cart-open");
            if (button) button.click();
        };

        if (document.readyState === "loading") {
            document.addEventListener("DOMContentLoaded", () => {
                // Корзина открывается только по нажатию пользователя.            });
        } else {
            // Корзина открывается только по нажатию пользователя.        }
    }
})();
