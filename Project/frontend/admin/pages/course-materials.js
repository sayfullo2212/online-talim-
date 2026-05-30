/* =========================================================
   COURSE MATERIALS
   Public view + staff management
========================================================= */

(function () {
  const state = {
    mode: "public",
    courses: [],
    materials: [],
    selectedCourseId: "",
    search: "",
    type: "all",
  };

  let elements = {};

  window.initCourseMaterials = async function () {
    cacheElements();

    const user = window.EduAdmin?.getUser?.() || window.EduAPI?.getUser?.();
    state.mode =
      window.location.pathname.includes("/manage/") &&
      user &&
        ["ADMIN", "TEACHER"].includes(user.role)
        ? "manage"
        : "public";

    bindEvents();
    if (elements.addBtn) {
      elements.addBtn.style.display = state.mode === "manage" ? "" : "none";
    }
    await loadCourses();
    await loadMaterials();
    render();
  };

  function cacheElements() {
    elements = {
      search: document.getElementById("materialSearch"),
      courseFilter: document.getElementById("filterCourse"),
      typeFilter: document.getElementById("filterType"),
      applyBtn: document.getElementById("applyMaterialFilter"),
      addBtn: document.getElementById("addMaterialBtn"),
      exportPdfBtn: document.getElementById("exportPDF"),
      exportXlsBtn: document.getElementById("exportXLS"),
      refreshBtn: document.getElementById("refreshMaterials"),
      tableBody: document.getElementById("materialsTableBody"),
      emptyState: document.getElementById("materialsEmpty"),
      modal: document.getElementById("materialModal"),
      form: document.getElementById("materialForm"),
      title: document.getElementById("materialTitle"),
      course: document.getElementById("materialCourse"),
      file: document.getElementById("materialFile"),
      description: document.getElementById("materialDescription"),
      closeModal: document.getElementById("closeMaterialModal"),
      cancelModal: document.getElementById("cancelMaterialModal"),
    };
  }

  function bindEvents() {
    elements.search?.addEventListener("input", () => {
      state.search = elements.search.value.trim().toLowerCase();
      render();
    });

    elements.courseFilter?.addEventListener("change", async () => {
      state.selectedCourseId = elements.courseFilter.value;
      await loadMaterials();
      render();
    });

    elements.typeFilter?.addEventListener("change", () => {
      state.type = elements.typeFilter.value || "all";
      render();
    });

    elements.applyBtn?.addEventListener("click", () => render());
    elements.exportPdfBtn?.addEventListener("click", () => window.print());
    elements.exportXlsBtn?.addEventListener("click", exportMaterialsXls);
    elements.refreshBtn?.addEventListener("click", refresh);
    elements.addBtn?.addEventListener("click", openModal);
    elements.closeModal?.addEventListener("click", closeModal);
    elements.cancelModal?.addEventListener("click", closeModal);
    elements.modal?.addEventListener("click", (event) => {
      if (event.target === elements.modal) closeModal();
    });
    elements.form?.addEventListener("submit", submitMaterial);
  }

  async function refresh() {
    await loadCourses();
    await loadMaterials();
    render();
  }

  function exportMaterialsXls() {
    const rows = getFilteredMaterials();
    const htmlRows = rows
      .map(
        (material, index) => `
          <tr>
            <td>${index + 1}</td>
            <td>${escapeHtml(material.title)}</td>
            <td>${escapeHtml(material.courseTitle || "—")}</td>
            <td>${escapeHtml(normalizeType(material.type))}</td>
            <td>${escapeHtml(material.description || "—")}</td>
            <td>${escapeHtml(formatDate(material.createdAt))}</td>
          </tr>
        `,
      )
      .join("");

    const table = `
      <html>
        <head>
          <meta charset="utf-8">
          <style>
            table { border-collapse: collapse; width: 100%; }
            th, td { border: 1px solid #ccc; padding: 8px; text-align: left; }
            th { background: #f3f4f6; }
          </style>
        </head>
        <body>
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Material nomi</th>
                <th>Kurs</th>
                <th>Turi</th>
                <th>Izoh</th>
                <th>Sana</th>
              </tr>
            </thead>
            <tbody>${htmlRows}</tbody>
          </table>
        </body>
      </html>
    `;

    const blob = new Blob([table], { type: "application/vnd.ms-excel;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `materials-${new Date().toISOString().slice(0, 10)}.xls`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  async function loadCourses() {
    try {
      if (state.mode === "manage") {
        const data = await EduAdmin.request("/courses/my");
        state.courses = data.courses || [];
      } else {
        const data = await EduPublic.courses();
        state.courses = data.courses || [];
      }

      if (
        state.selectedCourseId &&
        !state.courses.some((course) => course.id === state.selectedCourseId)
      ) {
        state.selectedCourseId = "";
      }

      renderCourseOptions();
    } catch (error) {
      console.error(error);
      state.courses = [];
      state.materials = [];
      renderCourseOptions();
      renderTable([]);
    }
  }

  async function loadMaterials() {
    if (!state.courses.length) {
      state.materials = [];
      return;
    }

    const targetCourses = state.selectedCourseId
      ? state.courses.filter((course) => course.id === state.selectedCourseId)
      : state.courses;

    try {
      const items = await Promise.all(
        targetCourses.map(async (course) => {
          const response =
            state.mode === "manage"
              ? await EduAdmin.request(`/materials/course/${course.id}`)
              : await EduPublic.course(course.id).then((data) => data.course?.materials || []);

          return (response || []).map((material) => ({
            ...material,
            courseTitle: course.title,
            courseId: course.id,
            courseCategory: course.category,
            courseLevel: course.level,
          }));
        }),
      );

      state.materials = items.flat();
    } catch (error) {
      console.error(error);
      state.materials = [];
    }
  }

  function renderCourseOptions() {
    const filter = elements.courseFilter;
    const modalCourse = elements.course;
    if (!filter || !modalCourse) return;

    const current = state.selectedCourseId || state.courses[0]?.id || "";
    const options = [
      `<option value="">Barcha kurslar</option>`,
      ...state.courses.map(
        (course) =>
          `<option value="${course.id}">${escapeHtml(course.title)}</option>`,
      ),
    ].join("");

    filter.innerHTML = options;
    modalCourse.innerHTML = state.courses
      .map(
        (course) =>
          `<option value="${course.id}">${escapeHtml(course.title)}</option>`,
      )
      .join("");

    if (current) {
      filter.value = state.selectedCourseId || "";
      modalCourse.value = current;
    }
  }

  function normalizeType(value) {
    const type = String(value || "").toLowerCase();
    if (["pdf", "doc", "docx", "txt", "ppt", "pptx", "zip", "rar"].includes(type)) {
      return "document";
    }
    if (["mp4", "mov", "webm", "mkv"].includes(type)) {
      return "video";
    }
    if (["mp3", "wav", "m4a", "ogg"].includes(type)) {
      return "audio";
    }
    return ["document", "video", "audio", "task", "test"].includes(type)
      ? type
      : "document";
  }

  function getFilteredMaterials() {
    return state.materials.filter((material) => {
      const haystack = [
        material.title,
        material.description,
        material.courseTitle,
        material.type,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const matchesSearch = !state.search || haystack.includes(state.search);
      const matchesType =
        state.type === "all" || normalizeType(material.type) === state.type;
      return matchesSearch && matchesType;
    });
  }

  function render() {
    const items = getFilteredMaterials();
    renderTable(items);
  }

  function renderTable(items) {
    const tableBody = elements.tableBody;
    const emptyState = elements.emptyState;
    if (!tableBody) return;

    tableBody.innerHTML = "";

    if (!items.length) {
      if (emptyState) emptyState.classList.remove("hidden");
      return;
    }

    if (emptyState) emptyState.classList.add("hidden");

    items.forEach((material, index) => {
      const tr = document.createElement("tr");
      const typeLabel = normalizeType(material.type);
      const canManage = state.mode === "manage";
      tr.innerHTML = `
        <td>${index + 1}</td>
        <td>
          <strong>${escapeHtml(material.title)}</strong>
        </td>
        <td>${escapeHtml(material.courseTitle || "—")}</td>
        <td>${typeBadge(typeLabel)}</td>
        <td>${escapeHtml(material.description || "—")}</td>
        <td>${escapeHtml(formatDate(material.createdAt))}</td>
        <td>
          ${
            material.url
              ? `<a href="${window.location.origin}${material.url}" target="_blank" rel="noopener">Ochish</a>`
              : "—"
          }
        </td>
        <td class="actions">
          <button class="icon-btn view" title="Ko‘rish">👁</button>
          ${canManage ? '<button class="icon-btn delete" title="O‘chirish">🗑</button>' : ""}
        </td>
      `;

      const buttons = tr.querySelectorAll(".icon-btn");
      const viewBtn = buttons[0];
      const deleteBtn = buttons[1];

      viewBtn?.addEventListener("click", () => {
        if (material.url) {
          window.open(`${window.location.origin}${material.url}`, "_blank", "noopener");
        }
      });

      deleteBtn?.addEventListener("click", async () => {
        if (!canManage) return;
        if (!confirm(`"${material.title}" materialini o‘chirmoqchimisiz?`)) return;
        try {
          await EduAdmin.request(`/materials/${material.id}`, { method: "DELETE" });
          await loadMaterials();
          render();
        } catch (error) {
          alert(error.message || "Material o‘chirilmadi");
        }
      });

      tableBody.appendChild(tr);
    });
  }

  function typeBadge(type) {
    const labels = {
      document: "Hujjat",
      video: "Video",
      audio: "Audio",
      task: "Topshiriq",
      test: "Test",
    };
    return `<span class="status active">${labels[type] || type}</span>`;
  }

  function openModal() {
    if (state.mode !== "manage") {
      alert("Material yuklash faqat o‘qituvchi va admin uchun.");
      return;
    }
    elements.modal?.classList.remove("hidden");
    elements.modal?.setAttribute("aria-hidden", "false");
    if (elements.course) {
      elements.course.value = state.selectedCourseId || state.courses[0]?.id || "";
    }
  }

  function closeModal() {
    elements.modal?.classList.add("hidden");
    elements.modal?.setAttribute("aria-hidden", "true");
    elements.form?.reset();
  }

  async function submitMaterial(event) {
    event.preventDefault();
    if (state.mode !== "manage") return;

    const title = elements.title?.value.trim();
    const courseId = elements.course?.value;
    const file = elements.file?.files?.[0];
    const description = elements.description?.value.trim();

    if (!title || !courseId || !file) {
      alert("Sarlavha, kurs va fayl majburiy");
      return;
    }

    const formData = new FormData();
    formData.append("title", title);
    formData.append("courseId", courseId);
    formData.append("file", file);
    if (description) {
      formData.append("description", description);
    }

    try {
      await EduAdmin.request("/materials", {
        method: "POST",
        body: formData,
        headers: {},
      });
      closeModal();
      state.selectedCourseId = courseId;
      if (elements.courseFilter) elements.courseFilter.value = courseId;
      await loadMaterials();
      render();
    } catch (error) {
      alert(error.message || "Material yuklanmadi");
    }
  }

  function escapeHtml(value) {
    if (value === null || value === undefined) return "";
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatDate(value) {
    if (!value) return "—";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "—";
    return date.toLocaleDateString("uz-UZ");
  }
})();
