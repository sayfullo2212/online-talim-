/* =========================================================
  PERSONAL ACTIVITY — JS
========================================================= */

(function () {

  window.initPersonalActivity = function () {

    const table = document.getElementById("activityTable");

    const coursesCount = document.getElementById("coursesCount");
    const completedLessons = document.getElementById("completedLessons");
    const testsPassed = document.getElementById("testsPassed");
    const avgScore = document.getElementById("avgScore");

    const studentSearch = document.getElementById("studentSearch");
    const activityFilter = document.getElementById("activityFilter");
    const reloadBtn = document.getElementById("reloadBtn");

    // DEMO DATA (backendga tayyor)
    const activities = [
      { type:"lesson", title:"HTML asoslari", date:"2025-02-01", result:"100%", status:"done" },
      { type:"lesson", title:"CSS dizayn", date:"2025-02-05", result:"100%", status:"done" },
      { type:"test", title:"JS Test #1", date:"2025-02-10", result:"85%", status:"done" },
      { type:"test", title:"AI Kirish testi", date:"2025-02-15", result:"Kutilmoqda", status:"pending" }
    ];

    function render() {
      table.innerHTML = "";

      let filtered = activities;

      if (activityFilter.value !== "all") {
        filtered = filtered.filter(a => a.type === activityFilter.value);
      }

      coursesCount.textContent = 3;
      completedLessons.textContent = activities.filter(a => a.type === "lesson").length;
      testsPassed.textContent = activities.filter(a => a.type === "test").length;
      avgScore.textContent = "88%";

      filtered.forEach((a, i) => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
          <td>${i + 1}</td>
          <td>${a.type === "lesson" ? "📘 Dars" : "📝 Test"}</td>
          <td>${a.title}</td>
          <td>${a.date}</td>
          <td>${a.result}</td>
          <td class="status-${a.status}">
            ${a.status === "done" ? "Yakunlangan" : "Jarayonda"}
          </td>
        `;
        table.appendChild(tr);
      });
    }

    activityFilter.addEventListener("change", render);
    reloadBtn.addEventListener("click", render);

    render();
  };

})();
