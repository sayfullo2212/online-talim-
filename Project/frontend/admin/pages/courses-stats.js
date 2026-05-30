/* =========================================================
   COURSES STATISTICS
========================================================= */

(function () {
  const state = {
    courses: [],
    search: "",
    status: "all",
  };

  let elements = {};

  window.initCoursesStats = async function () {
    if (window.location.pathname.includes("/manage/") && !window.EduAdmin?.requireAuth?.()) {
      return;
    }

    if (!window.location.pathname.includes("/manage/")) {
      if (typeof showStaffOnly === "function") {
        showStaffOnly("Kurslar statistikasi");
      }
      return;
    }

    cacheElements();
    bindEvents();
    await loadData();
    render();
  };

  function cacheElements() {
    elements = {
      tableBody: document.getElementById("coursesTable"),
      total: document.getElementById("totalCourses"),
      active: document.getElementById("activeCourses"),
      inactive: document.getElementById("inactiveCourses"),
      search: document.getElementById("searchCourse"),
      statusFilter: document.getElementById("statusFilter"),
      refreshBtn: document.getElementById("refreshStats"),
    };
  }

  function bindEvents() {
    elements.search?.addEventListener("input", () => {
      state.search = elements.search.value.trim().toLowerCase();
      render();
    });

    elements.statusFilter?.addEventListener("change", () => {
      state.status = elements.statusFilter.value || "all";
      render();
    });

    elements.refreshBtn?.addEventListener("click", loadData);
  }

  async function loadData() {
    try {
      const data = await EduAdmin.request("/stats/reports");
      state.courses = data.courses || [];
      render();
    } catch (error) {
      console.error(error);
      state.courses = [];
      if (elements.tableBody) {
        elements.tableBody.innerHTML = `<tr><td colspan="7">${escapeHtml(error.message || "Ma'lumot yuklanmadi")}</td></tr>`;
      }
    }
  }

  function render() {
    const courses = state.courses.filter((course) => {
      const haystack = [
        course.title,
        course.teacher,
        course.category,
        course.status,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      const matchesSearch = !state.search || haystack.includes(state.search);
      const matchesStatus =
        state.status === "all" || String(course.status).toLowerCase() === state.status;
      return matchesSearch && matchesStatus;
    });

    updateSummary(courses);
    renderTable(courses);
  }

  function updateSummary(filteredCourses) {
    const total = state.courses.length;
    const active = state.courses.filter((course) => course.status === "active").length;
    const inactive = state.courses.filter((course) => course.status !== "active").length;

    if (elements.total) elements.total.textContent = String(total);
    if (elements.active) elements.active.textContent = String(active);
    if (elements.inactive) elements.inactive.textContent = String(inactive);

    if (!filteredCourses.length && elements.tableBody) {
      elements.tableBody.innerHTML = `<tr><td colspan="7" class="empty-state">Natija topilmadi</td></tr>`;
    }
  }

  function renderTable(courses) {
    if (!elements.tableBody) return;

    if (!courses.length) {
      elements.tableBody.innerHTML = `<tr><td colspan="7" class="empty-state">Natija topilmadi</td></tr>`;
      return;
    }

    elements.tableBody.innerHTML = courses
      .map(
        (course, index) => `
          <tr>
            <td>${index + 1}</td>
            <td>
              <strong>${escapeHtml(course.title)}</strong>
              <div class="table-note">${escapeHtml(course.teacher || "—")}</div>
            </td>
            <td>${course.students ?? 0}</td>
            <td>${course.materials ?? 0}</td>
            <td>${course.tests ?? 0}</td>
            <td>
              <span class="status ${course.status === "active" ? "active" : "inactive"}">
                ${course.status === "active" ? "Faol" : "Nofaol"}
              </span>
              <div class="table-note">${escapeHtml(course.category || "IT")}</div>
            </td>
            <td>${formatDate(course.createdAt)}</td>
          </tr>
        `,
      )
      .join("");
  }

  function formatDate(value) {
    if (!value) return "—";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "—";
    return date.toLocaleDateString("uz-UZ");
  }

  function escapeHtml(value) {
    if (value === null || value === undefined) return "";
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }
})();
