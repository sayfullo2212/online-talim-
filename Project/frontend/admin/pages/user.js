/* =========================================================
  USERS REPORT — JS
========================================================= */

(function () {

  window.initUsersReport = function () {

    const table = document.getElementById("usersTable");
    const total = document.getElementById("totalUsers");
    const active = document.getElementById("activeUsers");
    const blocked = document.getElementById("blockedUsers");

    const roleFilter = document.getElementById("roleFilter");
    const periodFilter = document.getElementById("periodFilter");
    const btnRefresh = document.getElementById("btnRefresh");

    // DEMO DATA (keyin backenddan keladi)
    const users = [
      { name:"Ali Karimov", role:"student", status:"active", date:"2025-01-10" },
      { name:"Dilshod Akbarov", role:"teacher", status:"active", date:"2025-01-05" },
      { name:"Malika Raxmonova", role:"student", status:"blocked", date:"2024-12-15" },
      { name:"Admin", role:"admin", status:"active", date:"2024-11-01" }
    ];

    function render() {
      table.innerHTML = "";

      const role = roleFilter.value;

      const filtered = users.filter(u =>
        role === "all" ? true : u.role === role
      );

      total.textContent = filtered.length;
      active.textContent = filtered.filter(u => u.status === "active").length;
      blocked.textContent = filtered.filter(u => u.status === "blocked").length;

      filtered.forEach((u, i) => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
          <td>${i+1}</td>
          <td>${u.name}</td>
          <td>${u.role}</td>
          <td class="status-${u.status}">
            ${u.status === "active" ? "Faol" : "Bloklangan"}
          </td>
          <td>${u.date}</td>
        `;
        table.appendChild(tr);
      });
    }

    btnRefresh.addEventListener("click", () => {
      render();
      alert("📊 Foydalanuvchilar statistikasi yangilandi");
    });

    render();
  };

})();
