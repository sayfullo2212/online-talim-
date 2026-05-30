/* =====================================================
   AUTOMATIC TEST PAGE SCRIPT
   Tebis.Edu.uz — Admin Panel
   SPA + Backend Ready
===================================================== */

(function () {

  /* =====================
     STATE
  ===================== */

  let tests = [
    {
      id: 1,
      title: "Matematika — Kirish testi",
      subject: "Matematika",
      questions: 20,
      status: "active",
      createdAt: "2024-12-01"
    },
    {
      id: 2,
      title: "Fizika — Mexanika",
      subject: "Fizika",
      questions: 15,
      status: "draft",
      createdAt: "2024-12-10"
    }
  ];

  /* =====================
     INIT
  ===================== */

  window.initAutomaticTest = function () {
    console.log("🧪 Automatic Test sahifasi yuklandi");

    renderTable(tests);
    bindEvents();
  };

  /* =====================
     RENDER TABLE
  ===================== */

  function renderTable(data) {
    const tbody = document.querySelector("#testTableBody");
    if (!tbody) return;

    tbody.innerHTML = "";

    if (data.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="6" class="empty-row">
            📭 Testlar mavjud emas
          </td>
        </tr>
      `;
      return;
    }

    data.forEach(test => {
      const tr = document.createElement("tr");

      tr.innerHTML = `
        <td>${test.title}</td>
        <td>${test.subject}</td>
        <td>${test.questions}</td>
        <td>
          <span class="status ${test.status}">
            ${formatStatus(test.status)}
          </span>
        </td>
        <td>${test.createdAt}</td>
        <td>
          <button class="action-btn edit" data-id="${test.id}">✏️</button>
          <button class="action-btn delete" data-id="${test.id}">🗑</button>
        </td>
      `;

      tbody.appendChild(tr);
    });
  }

  function formatStatus(status) {
    if (status === "active") return "Faol";
    if (status === "draft") return "Qoralama";
    if (status === "archived") return "Arxiv";
    return status;
  }

  /* =====================
     EVENTS
  ===================== */

  function bindEvents() {

    /* SEARCH */
    const searchInput = document.getElementById("testSearch");
    if (searchInput) {
      searchInput.addEventListener("input", () => {
        const value = searchInput.value.toLowerCase();
        const filtered = tests.filter(t =>
          t.title.toLowerCase().includes(value)
        );
        renderTable(filtered);
      });
    }

    /* STATUS FILTER */
    const statusFilter = document.getElementById("statusFilter");
    if (statusFilter) {
      statusFilter.addEventListener("change", () => {
        const value = statusFilter.value;
        if (value === "all") {
          renderTable(tests);
        } else {
          renderTable(tests.filter(t => t.status === value));
        }
      });
    }

    /* ADD TEST */
    const addBtn = document.getElementById("addTestBtn");
    if (addBtn) {
      addBtn.addEventListener("click", () => {
        showToast("➕ Yangi test qo‘shish oynasi ochildi", "info");
        // keyin modal ochiladi
      });
    }

    /* TABLE ACTIONS */
    document.addEventListener("click", (e) => {

      /* EDIT */
      if (e.target.classList.contains("edit")) {
        const id = e.target.dataset.id;
        showToast(`✏️ Test tahrirlanmoqda (ID: ${id})`, "info");
      }

      /* DELETE */
      if (e.target.classList.contains("delete")) {
        const id = e.target.dataset.id;

        if (confirm("❗ Ushbu testni o‘chirishga ishonchingiz komilmi?")) {
          tests = tests.filter(t => t.id != id);
          renderTable(tests);
          showToast("🗑 Test o‘chirildi", "success");
        }
      }

    });
  }

  /* =====================
     TOAST NOTIFICATION
  ===================== */

  function showToast(message, type = "info") {
    let toast = document.createElement("div");
    toast.className = `toast ${type}`;
    toast.innerText = message;

    document.body.appendChild(toast);

    setTimeout(() => toast.classList.add("show"), 50);

    setTimeout(() => {
      toast.classList.remove("show");
      setTimeout(() => toast.remove(), 300);
    }, 3000);
  }

})();
