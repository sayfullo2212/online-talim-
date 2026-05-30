/* =========================================================
  COURSES STATISTICS — JS
========================================================= */

(function () {

  window.initCoursesStats = function () {

    const table = document.getElementById("coursesTable");
    const total = document.getElementById("totalCourses");
    const active = document.getElementById("activeCourses");
    const inactive = document.getElementById("inactiveCourses");

    const searchInput = document.getElementById("searchCourse");
    const statusFilter = document.getElementById("statusFilter");
    const refreshBtn = document.getElementById("refreshStats");

    // DEMO DATA (keyin backenddan keladi)
    const courses = [
      { name:"Web Dasturlash", students:120, lessons:32, status:"active", date:"2024-10-01" },
      { name:"Sun’iy intellekt", students:85, lessons:28, status:"active", date:"2024-09-15" },
      { name:"Ma’lumotlar bazasi", students:60, lessons:24, status:"inactive", date:"2023-12-20" },
      { name:"Python asoslari", students:150, lessons:40, status:"active", date:"2024-01-10" }
    ];

    function render() {
      table.innerHTML = "";

      let filtered = courses.filter(c =>
        c.name.toLowerCase().includes(searchInput.value.toLowerCase())
      );

      if (statusFilter.value !== "all") {
        filtered = filtered.filter(c => c.status === statusFilter.value);
      }

      total.textContent = filtered.length;
      active.textContent = filtered.filter(c => c.status === "active").length;
      inactive.textContent = filtered.filter(c => c.status === "inactive").length;

      filtered.forEach((c, i) => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
          <td>${i + 1}</td>
          <td>${c.name}</td>
          <td>${c.students}</td>
          <td>${c.lessons}</td>
          <td class="status-${c.status}">
            ${c.status === "active" ? "Faol" : "Nofaol"}
          </td>
          <td>${c.date}</td>
        `;
        table.appendChild(tr);
      });
    }

    searchInput.addEventListener("input", render);
    statusFilter.addEventListener("change", render);

    refreshBtn.addEventListener("click", () => {
      render();
      alert("📊 Kurslar statistikasi yangilandi");
    });

    render();
  };

})();
