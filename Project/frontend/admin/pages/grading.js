/* =========================================================
   BALL SYSTEM JS — ADMIN
========================================================= */

window.initBallSystem = function () {
  console.log("🎯 Ball tizimi yuklandi");

  const data = [
    { name: "Ali Karimov", course: "JavaScript", test: "Test 1", score: 95 },
    { name: "Madina Ismoilova", course: "Python", test: "Test 2", score: 72 },
    { name: "Jasur Bekov", course: "HTML/CSS", test: "Test 1", score: 48 },
    { name: "Dilnoza Xasanova", course: "React", test: "Final", score: 88 }
  ];

  const tbody = document.getElementById("ballTableBody");
  const totalStudents = document.getElementById("totalStudents");
  const averageScore = document.getElementById("averageScore");
  const failedCount = document.getElementById("failedCount");

  function renderTable(list) {
    tbody.innerHTML = "";
    list.forEach((item, i) => {
      const status = item.score >= 60 ? "status-pass" : "status-fail";
      const statusText = item.score >= 60 ? "O‘tdi" : "Yiqildi";

      tbody.innerHTML += `
        <tr>
          <td>${i + 1}</td>
          <td>${item.name}</td>
          <td>${item.course}</td>
          <td>${item.test}</td>
          <td>${item.score}</td>
          <td class="${status}">${statusText}</td>
        </tr>
      `;
    });
  }

  function updateStats(list) {
    totalStudents.textContent = list.length;
    averageScore.textContent =
      Math.round(list.reduce((s, i) => s + i.score, 0) / list.length);
    failedCount.textContent = list.filter(i => i.score < 60).length;
  }

  renderTable(data);
  updateStats(data);

  document.getElementById("searchInput").addEventListener("input", e => {
    const val = e.target.value.toLowerCase();
    const filtered = data.filter(i => i.name.toLowerCase().includes(val));
    renderTable(filtered);
    updateStats(filtered);
  });

  document.getElementById("scoreFilter").addEventListener("change", e => {
    let filtered = data;
    if (e.target.value === "high") filtered = data.filter(i => i.score >= 90);
    if (e.target.value === "medium") filtered = data.filter(i => i.score >= 60 && i.score < 90);
    if (e.target.value === "low") filtered = data.filter(i => i.score < 60);
    renderTable(filtered);
    updateStats(filtered);
  });

  document.getElementById("refreshBtn").onclick = () => {
    renderTable(data);
    updateStats(data);
  };
};
