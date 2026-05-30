/* =====================================================
   OVERVIEW.JS — ASOSIY (HOME) SAHIFA LOGIKASI
   Mos keladi:
   - overview.html
   - overview.css
   Talablar:
   - Tasdiqlash (confirm)
   - Sana bo‘yicha filtr (hafta/oy/yil/custom)
   - Notification (xabarlar)
   - Backendga tayyor
===================================================== */

document.addEventListener("DOMContentLoaded", () => {
  initOverview();
});

/* ===============================
   BOSHLANG‘ICH ISHGA TUSHISH
=============================== */
function initOverview() {
  bindToolbarActions();
  bindFilterActions();
  console.log("✅ Overview sahifasi to‘liq yuklandi");
}

/* ===============================
   TOOLBAR TUGMALARI
=============================== */
function bindToolbarActions() {
  document.querySelectorAll(".toolbar .btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const action = btn.dataset.action;
      handleToolbarAction(action, btn.textContent.trim());
    });
  });
}

function handleToolbarAction(action, label) {

  // Filtr tugmasi – tasdiqlashsiz ochiladi
  if (action === "filter") {
    toggleFilterPanel(true);
    return;
  }

  if (!confirm(`"${label}" amalini bajarishni tasdiqlaysizmi?`)) {
    notify("Amal bekor qilindi", "warning");
    return;
  }

  switch (action) {
    case "save":
      fakeBackend("Ma’lumotlar saqlandi");
      break;

    case "sort":
      fakeBackend("Ma’lumotlar sortirovka qilindi");
      break;

    case "pdf":
      fakeBackend("PDF fayl yaratildi");
      break;

    case "xls":
      fakeBackend("XLS fayl yaratildi");
      break;

    case "print":
      window.print();
      notify("Hujjat chop etildi", "success");
      break;

    case "refresh":
      location.reload();
      break;

    default:
      notify("Noma’lum amal", "error");
  }
}

/* ===============================
   FILTER PANEL BOSHQARUVI
=============================== */
function bindFilterActions() {

  // Tezkor filtrlar (1 hafta / 1 oy / 1 yil)
  document.querySelectorAll("[data-range]").forEach(btn => {
    btn.addEventListener("click", () => {
      const days = parseInt(btn.dataset.range);
      applyRangeFilter(days);
    });
  });

  // Custom sana bo‘yicha filtr
  document.getElementById("applyFilter").addEventListener("click", () => {
    applyCustomDateFilter();
  });

  // Filtr panelni yopish
  document.getElementById("closeFilter").addEventListener("click", () => {
    toggleFilterPanel(false);
  });
}

function toggleFilterPanel(show) {
  const panel = document.getElementById("filterPanel");
  panel.style.display = show ? "block" : "none";
}

/* ===============================
   FILTR LOGIKASI
=============================== */
function applyRangeFilter(days) {
  const rows = document.querySelectorAll("#moduleTable tr");
  const now = new Date();
  const limit = new Date();
  limit.setDate(now.getDate() - days);

  rows.forEach(row => {
    const rowDate = new Date(row.dataset.date);
    row.style.display = rowDate >= limit ? "" : "none";
  });

  notify(`${days} kunlik filtr qo‘llandi`, "success");
}

function applyCustomDateFilter() {
  const start = document.getElementById("startDate").value;
  const end = document.getElementById("endDate").value;
  const rows = document.querySelectorAll("#moduleTable tr");

  if (!start && !end) {
    notify("Sana oralig‘ini tanlang", "warning");
    return;
  }

  rows.forEach(row => {
    const rowDate = row.dataset.date;
    const visible =
      (!start || rowDate >= start) &&
      (!end || rowDate <= end);

    row.style.display = visible ? "" : "none";
  });

  notify("Tanlangan sana bo‘yicha filtr qo‘llandi", "success");
}

/* ===============================
   BACKENDGA TAYYOR (MOCK)
=============================== */
function fakeBackend(successMessage) {
  setTimeout(() => {
    notify(successMessage, "success");
  }, 500);
}

/* ===============================
   NOTIFICATION (XABAR)
=============================== */
function notify(message, type = "info") {

  let color;
  switch (type) {
    case "success": color = "#00ff9c"; break;
    case "warning": color = "#ffcc00"; break;
    case "error": color = "#ff4d4d"; break;
    default: color = "#8fd8ff";
  }

  const note = document.createElement("div");
  note.textContent = message;

  Object.assign(note.style, {
    position: "fixed",
    bottom: "30px",
    right: "30px",
    padding: "14px 18px",
    background: "rgba(0,0,0,0.85)",
    color: color,
    borderRadius: "12px",
    fontWeight: "600",
    boxShadow: "0 10px 30px rgba(0,0,0,.6)",
    zIndex: 9999,
    animation: "fadeNotify 3s ease"
  });

  document.body.appendChild(note);
  setTimeout(() => note.remove(), 3000);
}

/* ===============================
   NOTIFICATION ANIMATION
=============================== */
const anim = document.createElement("style");
anim.innerHTML = `
@keyframes fadeNotify {
  0% { opacity: 0; transform: translateY(20px); }
  10% { opacity: 1; transform: translateY(0); }
  90% { opacity: 1; }
  100% { opacity: 0; transform: translateY(20px); }
}`;
document.head.appendChild(anim);
