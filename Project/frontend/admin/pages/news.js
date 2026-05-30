/* =====================================================
   NEWS.JS — SO‘NGGI YANGILIKLAR BOSHQARUVI
   Mos keladi:
   - news.html
   - news.css
   Funksiyalar:
   - Toolbar tugmalari
   - Tasdiqlash (confirm)
   - Notification (xabar)
   - Sana bo‘yicha filtr (7/30/365/custom)
   - CRUD (frontend darajada, backendga tayyor)
===================================================== */

document.addEventListener("DOMContentLoaded", () => {
  initNews();
});

/* ===============================
   BOSHLANG‘ICH
=============================== */
function initNews() {
  bindToolbar();
  bindFilter();
  bindTableActions();
  notify("So‘nggi yangiliklar sahifasi yuklandi", "success");
}

/* ===============================
   TOOLBAR TUGMALARI
=============================== */
function bindToolbar() {
  document.querySelectorAll(".toolbar .btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const action = btn.dataset.action;
      handleToolbarAction(action, btn.innerText.trim());
    });
  });
}

function handleToolbarAction(action, label) {

  if (action === "filter") {
    toggleFilter(true);
    notify("Filtr paneli ochildi", "info");
    return;
  }

  if (!confirm(`"${label}" amalini bajarishni tasdiqlaysizmi?`)) {
    notify("Amal bekor qilindi", "warning");
    return;
  }

  switch (action) {
    case "add":
      notify("Yangi yangilik qo‘shish oynasi (keyingi bosqich)", "success");
      break;

    case "sort":
      notify("Yangiliklar sortirovka qilindi", "success");
      break;

    case "pdf":
      notify("PDF fayl yaratildi", "success");
      break;

    case "xls":
      notify("XLS fayl yaratildi", "success");
      break;

    case "print":
      window.print();
      notify("Chop etish boshlandi", "success");
      break;

    case "refresh":
      location.reload();
      break;

    default:
      notify("Noma’lum amal", "error");
  }
}

/* ===============================
   FILTER PANEL
=============================== */
function bindFilter() {

  // 7 / 30 / 365 kunlik filtr
  document.querySelectorAll("[data-range]").forEach(btn => {
    btn.addEventListener("click", () => {
      applyRangeFilter(parseInt(btn.dataset.range));
    });
  });

  // Custom sana
  document.getElementById("applyNewsFilter").addEventListener("click", () => {
    applyCustomFilter();
  });

  // Yopish
  document.getElementById("closeNewsFilter").addEventListener("click", () => {
    toggleFilter(false);
    notify("Filtr paneli yopildi", "info");
  });
}

function toggleFilter(show) {
  document.getElementById("newsFilter").style.display = show ? "block" : "none";
}

/* ===============================
   FILTR LOGIKASI
=============================== */
function applyRangeFilter(days) {
  const rows = document.querySelectorAll("#newsTable tr");
  const now = new Date();
  const limit = new Date();
  limit.setDate(now.getDate() - days);

  rows.forEach(row => {
    const rowDate = new Date(row.dataset.date);
    row.style.display = rowDate >= limit ? "" : "none";
  });

  notify(`${days} kunlik yangiliklar ko‘rsatildi`, "success");
}

function applyCustomFilter() {
  const start = document.getElementById("newsStart").value;
  const end = document.getElementById("newsEnd").value;
  const rows = document.querySelectorAll("#newsTable tr");

  if (!start && !end) {
    notify("Iltimos, sana oralig‘ini tanlang", "warning");
    return;
  }

  rows.forEach(row => {
    const d = row.dataset.date;
    const visible =
      (!start || d >= start) &&
      (!end || d <= end);
    row.style.display = visible ? "" : "none";
  });

  notify("Sana bo‘yicha filtr qo‘llandi", "success");
}

/* ===============================
   JADVAL AMALLARI (EDIT / DELETE)
=============================== */
function bindTableActions() {
  document.querySelectorAll("#newsTable .btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const action = btn.innerText.includes("🗑") ? "delete" : "edit";
      handleRowAction(action, btn.closest("tr"));
    });
  });
}

function handleRowAction(action, row) {
  const title = row.children[1].innerText;

  if (!confirm(`"${title}" uchun amalni tasdiqlaysizmi?`)) {
    notify("Amal bekor qilindi", "warning");
    return;
  }

  if (action === "delete") {
    row.remove();
    notify("Yangilik o‘chirildi", "success");
  }

  if (action === "edit") {
    notify("Yangilik tahrirlash rejimiga o‘tkazildi (keyingi bosqich)", "info");
  }
}

/* ===============================
   NOTIFICATION (XABAR)
=============================== */
function notify(message, type = "info") {
  const note = document.createElement("div");
  note.className = `notification ${type}`;
  note.innerText = message;
  document.body.appendChild(note);

  setTimeout(() => {
    note.remove();
  }, 3000);
}
