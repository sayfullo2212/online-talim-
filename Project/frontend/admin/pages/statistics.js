/* =====================================================
   DASHBOARD.JS — STATISTIKA PANELI
   Mos keladi: dashboard.html + dashboard.css
   Muallif: Admin Panel (SPA)
===================================================== */

document.addEventListener("DOMContentLoaded", () => {
  initDashboard();
});

/* ================= INIT ================= */
function initDashboard() {
  notify("Statistika paneli yuklandi", "info");

  bindEvents();
  loadDashboardData("week");
}

/* ================= EVENTS ================= */
function bindEvents() {
  const filterBtn = document.getElementById("applyFilter");
  const periodSelect = document.getElementById("periodFilter");

  if (filterBtn) {
    filterBtn.addEventListener("click", applyFilter);
  }

  if (periodSelect) {
    periodSelect.addEventListener("change", () => {
      const val = periodSelect.value;
      toggleCustomDate(val === "custom");
    });
  }

  document.querySelectorAll(".actions .btn").forEach(btn => {
    btn.addEventListener("click", handleAction);
  });
}

/* ================= FILTER ================= */
function toggleCustomDate(show) {
  document.getElementById("fromDate").style.display = show ? "inline-block" : "none";
  document.getElementById("toDate").style.display = show ? "inline-block" : "none";
}

function applyFilter() {
  const period = document.getElementById("periodFilter").value;

  if (!confirm("Filtrni qo‘llashni tasdiqlaysizmi?")) {
    notify("Filtrlash bekor qilindi", "warning");
    return;
  }

  loadDashboardData(period);
  notify("Statistika filtrlandi", "success");
}

/* ================= DATA LOADER ================= */
function loadDashboardData(period) {
  // 🔴 Bu joy keyinchalik BACKEND API bilan ulanadi
  // fetch(`/api/dashboard?period=${period}`)

  const data = mockDashboardData(period);

  updateCards(data);
  updateTable(data.table);
}

/* ================= UPDATE UI ================= */
function updateCards(data) {
  setText("usersCount", data.users);
  setText("coursesCount", data.courses);
  setText("testsCount", data.tests);
  setText("certCount", data.certificates);
}

function updateTable(rows) {
  const tbody = document.getElementById("statsTable");
  tbody.innerHTML = "";

  rows.forEach(r => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${r.date}</td>
      <td>${r.users}</td>
      <td>${r.courses}</td>
      <td>${r.tests}</td>
      <td>${r.certificates}</td>
    `;
    tbody.appendChild(tr);
  });
}

/* ================= ACTIONS ================= */
function handleAction(e) {
  const text = e.target.innerText;

  if (!confirm(`${text} amalini bajarishni tasdiqlaysizmi?`)) {
    notify(`${text} bekor qilindi`, "warning");
    return;
  }

  switch (true) {
    case text.includes("PDF"):
      notify("PDF hisobot tayyorlandi", "success");
      break;

    case text.includes("XLS"):
      notify("Excel (XLS) eksport qilindi", "success");
      break;

    case text.includes("Chop"):
      window.print();
      notify("Chop etishga yuborildi", "info");
      break;

    case text.includes("Yangilash"):
      loadDashboardData(document.getElementById("periodFilter").value);
      notify("Ma’lumotlar yangilandi", "success");
      break;

    default:
      notify("Amal bajarildi", "info");
  }
}

/* ================= HELPERS ================= */
function setText(id, value) {
  const el = document.getElementById(id);
  if (el) el.innerText = value;
}

/* ================= NOTIFICATION ================= */
function notify(message, type = "info") {
  const div = document.createElement("div");
  div.className = `notification ${type}`;
  div.innerText = message;

  document.body.appendChild(div);

  setTimeout(() => div.remove(), 3000);
}

/* ================= MOCK DATA ================= */
function mockDashboardData(period) {
  let factor = 1;
  if (period === "month") factor = 3;
  if (period === "year") factor = 12;

  return {
    users: 120 * factor,
    courses: 18 * factor,
    tests: 95 * factor,
    certificates: 47 * factor,
    table: generateTableRows(factor)
  };
}

function generateTableRows(factor) {
  const rows = [];
  for (let i = 0; i < 7; i++) {
    rows.push({
      date: new Date(Date.now() - i * 86400000).toLocaleDateString(),
      users: Math.floor(Math.random() * 20 * factor),
      courses: Math.floor(Math.random() * 5 * factor),
      tests: Math.floor(Math.random() * 15 * factor),
      certificates: Math.floor(Math.random() * 8 * factor)
    });
  }
  return rows;
}
