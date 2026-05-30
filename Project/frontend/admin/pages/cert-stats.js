/* =========================================================
  CERTIFICATES STATISTICS — JS
========================================================= */

(function () {

  window.initCertificatesStats = function () {

    const table = document.getElementById("certTable");
    const total = document.getElementById("totalCerts");
    const month = document.getElementById("thisMonth");
    const year = document.getElementById("thisYear");

    const searchInput = document.getElementById("searchStudent");
    const courseFilter = document.getElementById("courseFilter");
    const refreshBtn = document.getElementById("refreshBtn");

    // DEMO DATA (backendga tayyor)
    const certs = [
      { student:"Ali Karimov", course:"Web Dasturlash", code:"CERT-001", date:"2025-01-12", status:"valid" },
      { student:"Dilshod Akramov", course:"AI", code:"CERT-002", date:"2025-02-03", status:"valid" },
      { student:"Madina Usmonova", course:"Python", code:"CERT-003", date:"2024-11-22", status:"valid" }
    ];

    function render() {
      table.innerHTML = "";

      let filtered = certs.filter(c =>
        c.student.toLowerCase().includes(searchInput.value.toLowerCase())
      );

      if (courseFilter.value !== "all") {
        filtered = filtered.filter(c => c.course === courseFilter.value);
      }

      total.textContent = filtered.length;
      month.textContent = filtered.filter(c => c.date.startsWith("2025-02")).length;
      year.textContent = filtered.filter(c => c.date.startsWith("2025")).length;

      filtered.forEach((c, i) => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
          <td>${i + 1}</td>
          <td>${c.student}</td>
          <td>${c.course}</td>
          <td>${c.code}</td>
          <td>${c.date}</td>
          <td class="status-valid">Yaroqli</td>
        `;
        table.appendChild(tr);
      });
    }

    searchInput.addEventListener("input", render);
    courseFilter.addEventListener("change", render);

    refreshBtn.addEventListener("click", () => {
      render();
      alert("🎓 Sertifikatlar statistikasi yangilandi");
    });

    render();
  };

})();
