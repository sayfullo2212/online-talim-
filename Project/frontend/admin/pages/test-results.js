/* =========================================================
   RESULT PANEL SCRIPT
========================================================= */

const mockResults = [
  { student:"Ali Karimov", subject:"Matematika", test:"Test 1", score:18, percent:90, status:"pass", date:"2025-01-10" },
  { student:"Dilnoza Islomova", subject:"Fizika", test:"Test 2", score:12, percent:60, status:"fail", date:"2025-01-12" },
  { student:"Jasmin Xolmatova", subject:"Ingliz tili", test:"Grammar", score:16, percent:80, status:"pass", date:"2025-01-15" }
];

function initResultPanel() {
  renderTable(mockResults);
  fillStats(mockResults);
  bindEvents();
  console.log("✅ Natija paneli tayyor");
}

function renderTable(data) {
  const body = document.getElementById("resultTableBody");
  body.innerHTML = "";

  data.forEach((r, i) => {
    body.innerHTML += `
      <tr>
        <td>${i+1}</td>
        <td>${r.student}</td>
        <td>${r.subject}</td>
        <td>${r.test}</td>
        <td>${r.score}</td>
        <td>${r.percent}%</td>
        <td class="${r.status === 'pass' ? 'status-pass':'status-fail'}">
          ${r.status === 'pass' ? 'O‘tdi':'Yiqildi'}
        </td>
        <td>${r.date}</td>
        <td>
          <button class="btn info" onclick="viewResult('${r.student}')">👁</button>
        </td>
      </tr>
    `;
  });
}

function fillStats(data) {
  document.getElementById("statTotalTests").textContent = data.length;
  document.getElementById("statPassed").textContent = data.filter(r=>r.status==="pass").length;
  document.getElementById("statFailed").textContent = data.filter(r=>r.status==="fail").length;
  document.getElementById("statAverage").textContent =
    Math.round(data.reduce((a,b)=>a+b.percent,0)/data.length) + "%";
}

function bindEvents() {
  document.getElementById("filterBtn").onclick = () => {
    alert("🔍 Filtrlash bajarildi (demo)");
  };

  document.getElementById("resetBtn").onclick = () => {
    renderTable(mockResults);
    fillStats(mockResults);
    alert("♻️ Filtrlar tozalandi");
  };

  document.getElementById("exportExcel").onclick = () =>
    alert("📗 Excel eksport (backend ulanadi)");
  document.getElementById("exportPDF").onclick = () =>
    alert("📕 PDF eksport (backend ulanadi)");
  document.getElementById("refreshResults").onclick = () =>
    alert("🔄 Ma’lumotlar yangilandi");
}

function viewResult(student) {
  alert("👤 Natija ko‘rildi: " + student);
}
