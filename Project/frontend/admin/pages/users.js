window.initUsers = async function () {
  const user = window.EduAdmin?.getUser?.();
  if (!user || user.role !== "ADMIN") {
    if (typeof showStaffOnly === "function") {
      showStaffOnly("Foydalanuvchilar soni");
    }
    return;
  }

  const table = document.getElementById("usersTable");
  const total = document.getElementById("totalUsers");
  const active = document.getElementById("activeUsers");
  const blocked = document.getElementById("blockedUsers");
  const roleFilter = document.getElementById("roleFilter");
  const btnRefresh = document.getElementById("btnRefresh");
  const btnAddUser = document.getElementById("btnAddUser");

  if (!table) return;

  let users = [];
  let editingId = null;

  async function load() {
    try {
      const role = roleFilter?.value || "all";
      const query = role !== "all" ? `?role=${role}` : "";
      const data = await EduAdmin.request(`/users${query}`);
      users = data.users || [];

      if (total) total.textContent = data.stats?.total ?? users.length;
      if (active) active.textContent = data.stats?.active ?? 0;
      if (blocked) blocked.textContent = data.stats?.blocked ?? 0;

      render();
    } catch (err) {
      console.error(err);
      table.innerHTML = `<tr><td colspan="7">${err.message}</td></tr>`;
    }
  }

  function render() {
    table.innerHTML = "";
    users.forEach((u, i) => {
      const tr = document.createElement("tr");
      const roleLabel = { STUDENT: "Talaba", TEACHER: "O‘qituvchi", ADMIN: "Admin" };
      tr.innerHTML = `
        <td>${i + 1}</td>
        <td>${escapeHtml(u.fullName)}</td>
        <td>${escapeHtml(u.email)}</td>
        <td><span class="badge" style="background: rgba(255,255,255,0.08); font-weight: 600; padding: 4px 8px; border-radius: 8px;">${roleLabel[u.role] || u.role}</span></td>
        <td class="status-${u.status}">
          ${u.status === "active" ? "Faol" : "Bloklangan"}
        </td>
        <td>${new Date(u.createdAt).toLocaleDateString("uz-UZ")}</td>
        <td>
          <button class="action-btn edit" onclick="openEditUser('${u.id}')">✏️</button>
          <button class="action-btn delete" onclick="deleteUser('${u.id}')">🗑</button>
        </td>
      `;
      table.appendChild(tr);
    });
  }

  // Modals operations
  window.closeUserModal = () => {
    document.getElementById("addUserModal")?.classList.add("hidden");
  };

  window.closeEditUserModal = () => {
    document.getElementById("editUserModal")?.classList.add("hidden");
  };

  btnAddUser?.addEventListener("click", () => {
    document.getElementById("newUserFullName").value = "";
    document.getElementById("newUserEmail").value = "";
    document.getElementById("newUserPassword").value = "";
    document.getElementById("newUserRole").value = "STUDENT";
    document.getElementById("addUserModal")?.classList.remove("hidden");
  });

  document.getElementById("saveUserBtn")?.addEventListener("click", async () => {
    const fullName = document.getElementById("newUserFullName").value.trim();
    const email = document.getElementById("newUserEmail").value.trim();
    const password = document.getElementById("newUserPassword").value;
    const role = document.getElementById("newUserRole").value;

    if (!fullName || !email || !password) {
      alert("Barcha maydonlarni to‘ldiring");
      return;
    }

    try {
      await EduAdmin.request("/auth/register", {
        method: "POST",
        body: JSON.stringify({ fullName, email, password, role }),
      });
      window.closeUserModal();
      await load();
      alert("Foydalanuvchi muvaffaqiyatli qo‘shildi");
    } catch (err) {
      alert(err.message || "Xatolik yuz berdi");
    }
  });

  window.openEditUser = (userId) => {
    const u = users.find(x => x.id === userId);
    if (!u) return;

    editingId = userId;
    document.getElementById("editUserFullName").value = u.fullName;
    document.getElementById("editUserRole").value = u.role;
    document.getElementById("editUserStatus").value = u.status;
    document.getElementById("editUserModal")?.classList.remove("hidden");
  };

  document.getElementById("updateUserBtn")?.addEventListener("click", async () => {
    if (!editingId) return;

    const fullName = document.getElementById("editUserFullName").value.trim();
    const role = document.getElementById("editUserRole").value;
    const status = document.getElementById("editUserStatus").value;

    if (!fullName) {
      alert("Ismni to‘ldiring");
      return;
    }

    try {
      await EduAdmin.request(`/users/${editingId}`, {
        method: "PATCH",
        body: JSON.stringify({ fullName, role, status }),
      });
      window.closeEditUserModal();
      await load();
      alert("Foydalanuvchi muvaffaqiyatli yangilandi");
    } catch (err) {
      alert(err.message || "Xatolik yuz berdi");
    }
  });

  window.deleteUser = async (userId) => {
    if (!confirm("Foydalanuvchini tizimdan butunlay o‘chirishni xohlaysizmi?")) return;

    try {
      await EduAdmin.request(`/users/${userId}`, {
        method: "DELETE",
      });
      await load();
      alert("Foydalanuvchi muvaffaqiyatli o‘chirildi");
    } catch (err) {
      alert(err.message || "O‘chirishda xatolik");
    }
  };

  function escapeHtml(str) {
    if (str === null || str === undefined) return "";
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  roleFilter?.addEventListener("change", load);
  btnRefresh?.addEventListener("click", load);

  await load();
};

window.initUsersReport = window.initUsers;
