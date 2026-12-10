(() => {
    "use strict";

    const $ = (selector) => document.querySelector(selector);
    const API_BASE = "https://worker.vikamisustina76.workers.dev";
    const phone = "+7 908 027-70-31";

    const panel = $("#payment-panel");
    if (!panel) return;

    let currentOrderId = null;
    let pollTimer = null;

    panel.hidden = true;

    const ticketNumber = $("#ticket-number");
    const ticketStatus = $("#ticket-status");
    const ticketDetails = $("#ticket-details");
    const printButton = $("#print-ticket");
    const paymentLink = $(".payment-ozon");

    if (ticketNumber) ticketNumber.textContent = "Не выдан";
    if (ticketStatus) ticketStatus.textContent = "ЗАКАЗ ЕЩЁ НЕ ПОДТВЕРЖДЁН";
    if (printButton) printButton.disabled = true;

    function show(result, message) {
        if (!result || !result.id) {
            alert("Сервер не вернул номер заказа.");
            return;
        }

        currentOrderId = result.id;

        if (pollTimer) {
            clearTimeout(pollTimer);
            pollTimer = null;
        }

        if (ticketNumber) ticketNumber.textContent = "Пока не выдан";

        if (ticketStatus) {
            ticketStatus.textContent = "ОЖИДАЕТ ПРОВЕРКИ ОПЛАТЫ";
        }

        if (ticketDetails) {
            ticketDetails.textContent =
                "Заказ № " + result.id + "\n" +
                "Сумма: " + Number(result.total || 0).toLocaleString("ru-RU") + " ₽\n\n" +
                message;
        }

        if (paymentLink && result.paymentUrl) {
            try {
                const url = new URL(result.paymentUrl);
                if (url.protocol === "https:") {
                    paymentLink.href = url.href;
                }
            } catch {
                console.warn("Некорректная ссылка оплаты от сервера.");
            }
        }

        if (printButton) printButton.disabled = true;

        panel.hidden = false;
        panel.scrollIntoView({ behavior: "smooth", block: "start" });

        pollStatus();
    }

    async function pollStatus() {
        const orderId = currentOrderId;
        if (!orderId) return;

        try {
            const response = await fetch(
                API_BASE + "/api/orders/" + encodeURIComponent(orderId),
                {
                    headers: { "Accept": "application/json" },
                    cache: "no-store"
                }
            );

            if (currentOrderId !== orderId) return;

            if (response.ok) {
                const order = await response.json();

                if (order.ticket) {
                    if (ticketNumber) {
                        ticketNumber.textContent = order.ticket;
                    }

                    if (ticketStatus) {
                        const labels = {
                            accepted: "ОПЛАТА ПОДТВЕРЖДЕНА — ЗАКАЗ ПРИНЯТ",
                            preparing: "ЗАКАЗ ГОТОВИТСЯ",
                            ready: "ЗАКАЗ ГОТОВ К ВЫДАЧЕ"
                        };

                        ticketStatus.textContent =
                            labels[order.status] || "ЗАКАЗ ПОДТВЕРЖДЁН";
                    }

                    if (printButton) printButton.disabled = false;
                } else {
                    if (ticketStatus) {
                        const labels = {
                            pending_payment: "ОЖИДАЕТ ПРОВЕРКИ ОПЛАТЫ"
                        };

                        ticketStatus.textContent =
                            labels[order.status] || "ОЖИДАЕТ ПОДТВЕРЖДЕНИЯ";
                    }
                }
            }
        } catch (error) {
            console.warn("Пока не удалось обновить статус заказа:", error);
        }

        // Продолжаем опрос даже после выдачи талона.
        if (currentOrderId === orderId) {
            pollTimer = setTimeout(pollStatus, 5000);
        }
    }

    window.HomeKitchenPayment = { show };

    $("#copy-sbp-phone")?.addEventListener("click", async () => {
        try {
            await navigator.clipboard.writeText(phone);
            $("#copy-sbp-phone").textContent = "Скопировано!";
        } catch {
            window.prompt("Скопируйте номер для СБП:", phone);
        }
    });

    printButton?.addEventListener("click", () => {
        if (printButton.disabled || !ticketNumber?.textContent ||
            ticketNumber.textContent === "Пока не выдан") {
            return;
        }
        window.print();
    });
})();

