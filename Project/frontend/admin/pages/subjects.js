/* =========================================================
   SUBJECTS PAGE SCRIPT
   Tebis.Edu.uz — Admin Panel
   Sahifa: Fanlar ro‘yxati
========================================================= */

(function () {

  /* =========================
     MA’LUMOTLAR (TEMP DATA)
     Keyin API bilan almashtiriladi
  ========================= */
  let subjects = [
    { id: 1, name: "Matematika", teacher: "A. Karimov", courses: 6, status: "active" },
    { id: 2, name: "Fizika", teacher: "D. Usmonova", courses: 4, status: "active" },
    { id: 3, name: "Informatika", teacher: "J. Abdullayev", courses: 8, status: "inactive" },
    { id: 4, name: "Ingliz tili", teacher: "M. Brown", courses: 5, status: "active" }
  ];

  let tableBody, searchInput, statusFilter;

  /* =========================
     INIT — SAHIFA YUKLANGANDA
  ========================= */
  window.initSubjects = function () {
    tableBody   = document.getElementById("subjectsTableBody");
    searchInput = document.getElementById("subjectSearch");
    statusFilter = document.getElementById("subjectStatus");

    renderTable(subjects);
    bindEvents();

    console.log("📘 Fanlar ro‘yxati sahifasi ishga tushdi");
  };

  /* =========================
     TABLE RENDER
  ========================= */
  function renderTable(data) {
    tableBody.innerHTML = "";

    if (data.length === 0) {
      tableBody.innerHTML = `
        <tr>
          <td colspan="6" style="text-align:center;opacity:.7">
            Hech qanday fan topilmadi
          </td>
        </tr>`;
      return;
    }

    data.forEach((item, index) => {
      const tr = document.createElement("tr");

      tr.innerHTML = `
        <td>${index + 1}</td>
        <td>${item.name}</td>
        <td>${item.teacher}</td>
        <td>${item.courses}</td>
        <td>
          <span class="badge ${item.status}">
            ${item.status === "active" ? "Faol" : "Nofaol"}
          </span>
        </td>
        <td>
          <div class="row-actions">
            <button class="icon-btn" onclick="editSubject(${item.id})">✏️</button>
            <button class="icon-btn danger" onclick="deleteSubject(${item.id})">🗑</button>
          </div>
        </td>
      `;

      tableBody.appendChild(tr);
    });
  }

  /* =========================
     EVENTS
  ========================= */
  function bindEvents() {

    // Qidirish
    searchInput.addEventListener("input", filterData);

    // Status bo‘yicha filter
    statusFilter.addEventListener("change", filterData);

    // Qo‘shish knopkasi
    const addBtn = document.getElementById("addSubjectBtn");
    if (addBtn) {
      addBtn.addEventListener("click", () => {
        showMessage("➕ Yangi fan qo‘shish (modal keyingi bosqichda)");
      });
    }
  }

  function filterData() {
    const keyword = searchInput.value.toLowerCase();
    const status  = statusFilter.value;

    const filtered = subjects.filter(s => {
      const matchText =
        s.name.toLowerCase().includes(keyword) ||
        s.teacher.toLowerCase().includes(keyword);

      const matchStatus =
        status === "all" || s.status === status;

      return matchText && matchStatus;
    });

    renderTable(filtered);
  }

  /* =========================
     CRUD (Frontend level)
  ========================= */

  window.editSubject = function (id) {
    const subject = subjects.find(s => s.id === id);
    if (!subject) return;

    showMessage(`✏️ Tahrirlash: ${subject.name}`);
  };

  window.deleteSubject = function (id) {
    const subject = subjects.find(s => s.id === id);
    if (!subject) return;

    if (!confirm(`❗ "${subject.name}" fanini o‘chirmoqchimisiz?`)) return;

    subjects = subjects.filter(s => s.id !== id);
    renderTable(subjects);

    showMessage("🗑 Fan o‘chirildi");
  };

  /* =========================
     XABAR (TOAST / ALERT)
  ========================= */
  function showMessage(text) {
    const toast = document.createElement("div");
    toast.textContent = text;
    toast.style.position = "fixed";
    toast.style.bottom = "20px";
    toast.style.right = "20px";
    toast.style.padding = "12px 16px";
    toast.style.background = "rgba(20,40,90,.9)";
    toast.style.color = "#fff";
    toast.style.borderRadius = "12px";
    toast.style.boxShadow = "0 10px 30px rgba(0,0,0,.4)";
    toast.style.zIndex = "9999";
    toast.style.animation = "fadeIn .3s ease";

    document.body.appendChild(toast);

    setTimeout(() => {
      toast.remove();
    }, 2500);
  }

})();
