/* =====================================================
   QUICK.JS — TEZKOR MENYU
   SPA ichida qayta-qayta alert chiqarmaslik uchun
   faqat kerakli tugmalarni bir marta bog‘laydi.
===================================================== */

function initQuickMenu() {
  document.querySelectorAll(".overview-card .btn").forEach((btn) => {
    if (btn.dataset.quickBound === "1") return;
    btn.dataset.quickBound = "1";
    btn.addEventListener("click", () => {
      const card = btn.closest(".overview-card");
      const title = card?.querySelector("strong")?.innerText || "Amal";
      handleQuickAction(title);
    });
  });
}

function handleQuickAction(title) {
  const actionMap = {
    "Yangi kurs": "Kurs yaratish oynasi ochildi",
    "Yangi yangilik": "Yangilik qo‘shish oynasi ochildi",
    "Test qo‘shish": "Test yaratish sahifasi ochildi",
    Sertifikat: "Sertifikat generatsiyasi ochildi",
    Foydalanuvchi: "Foydalanuvchi qo‘shish sahifasi ochildi",
    Statistika: "Statistika paneli ochildi",
  };

  if (!actionMap[title]) return;

  if (typeof notify === "function") {
    notify(actionMap[title], "success");
  } else {
    console.info(actionMap[title]);
  }
}

window.initQuickMenu = initQuickMenu;
