/* =========================================================
   COURSE DOCUMENTS
   Public view + staff management
========================================================= */

(function () {
  const state = {
    mode: "public",
    courses: [],
    docs: [],
    selectedCourseId: localStorage.getItem("selectedCourseId") || "",
  };

  let elements = {};

  window.initCourseDocs = async function () {
    cacheElements();
    state.mode = detectMode();
    bindEvents();
    toggleManageUI();

    await loadCourses();
    await loadDocs();
    renderDocs();
  };

  function detectMode() {
    const manageUser = window.EduAdmin?.getUser?.();
    if (
      window.location.pathname.includes("/manage/") &&
      manageUser &&
      ["ADMIN", "TEACHER"].includes(manageUser.role)
    ) {
      return "manage";
    }
    return "public";
  }

  function cacheElements() {
    elements = {
      addBtn: document.getElementById("addDocBtn"),
      refreshBtn: document.getElementById("refreshDocs"),
      courseLabel: document.getElementById("selectedDocCourseLabel"),
      uploadCard: document.getElementById("docUploadCard"),
      form: document.getElementById("docUploadForm"),
      course: document.getElementById("docCourse"),
      title: document.getElementById("docTitle"),
      description: document.getElementById("docDescription"),
      file: document.getElementById("docFile"),
      resetBtn: document.getElementById("resetDocForm"),
      tableBody: document.getElementById("docsTable"),
    };
  }

  function bindEvents() {
    elements.addBtn?.addEventListener("click", openUploadCard);
    elements.refreshBtn?.addEventListener("click", refreshDocs);
    elements.form?.addEventListener("submit", uploadDocument);
    elements.resetBtn?.addEventListener("click", resetUploadForm);
    elements.course?.addEventListener("change", async () => {
      state.selectedCourseId = elements.course.value;
      localStorage.setItem("selectedCourseId", state.selectedCourseId);
      updateCourseLabel();
      await loadDocs();
      renderDocs();
    });
  }

  function toggleManageUI() {
    const canManage = state.mode === "manage";
    if (elements.addBtn) elements.addBtn.style.display = canManage ? "" : "none";
    if (elements.uploadCard) elements.uploadCard.classList.toggle("hidden", !canManage);
  }

  async function loadCourses() {
    try {
      const data =
        state.mode === "manage"
          ? await EduAdmin.request("/courses/my")
          : await EduPublic.courses();

      state.courses = data.courses || [];

      if (
        !state.selectedCourseId ||
        !state.courses.some((course) => course.id === state.selectedCourseId)
      ) {
        state.selectedCourseId = state.courses[0]?.id || "";
      }

      if (state.selectedCourseId) {
        localStorage.setItem("selectedCourseId", state.selectedCourseId);
      }

      renderCourseOptions();
      updateCourseLabel();
    } catch (error) {
      console.error(error);
      state.courses = [];
      state.selectedCourseId = "";
      renderCourseOptions();
      updateCourseLabel();
      notify(error.message || "Kurslar yuklanmadi", "error");
    }
  }

  function renderCourseOptions() {
    const select = elements.course;
    if (!select) return;

    select.innerHTML = state.courses
      .map((course) => `<option value="${course.id}">${escapeHtml(course.title)}</option>`)
      .join("");

    if (state.selectedCourseId) {
      select.value = state.selectedCourseId;
    }
  }

  function updateCourseLabel() {
    if (!elements.courseLabel) return;
    const course = state.courses.find((item) => item.id === state.selectedCourseId);
    elements.courseLabel.textContent = course
      ? `Tanlangan kurs: ${course.title}`
      : "Tanlangan kurs bo‘yicha hujjatlar ko‘rsatiladi";
  }

  async function loadDocs() {
    if (!state.selectedCourseId) {
      state.docs = [];
      return;
    }

    try {
      if (state.mode === "manage") {
        state.docs = await EduAdmin.request(`/materials/course/${state.selectedCourseId}`);
      } else {
        const data = await EduPublic.course(state.selectedCourseId);
        state.docs = data.course?.materials || [];
      }
    } catch (error) {
      console.error(error);
      state.docs = [];
      notify(error.message || "Hujjatlar yuklanmadi", "error");
    }
  }

  function renderDocs() {
    const tbody = elements.tableBody;
    if (!tbody) return;

    tbody.innerHTML = "";

    if (!state.docs.length) {
      tbody.innerHTML = `
        <tr>
          <td colspan="5" style="text-align:center;padding:20px;">Hujjatlar yo‘q</td>
        </tr>
      `;
      return;
    }

    const base = window.location.origin;
    state.docs.forEach((doc, index) => {
      const tr = document.createElement("tr");
      const canManage = state.mode === "manage";
      const fileUrl = doc.url ? `${base}${doc.url}` : "";

      tr.innerHTML = `
        <td>${index + 1}</td>
        <td><strong>${escapeHtml(doc.title)}</strong></td>
        <td>${escapeHtml(normalizeDocType(doc.type))}</td>
        <td>${escapeHtml(formatDate(doc.createdAt))}</td>
        <td>
          ${
            fileUrl
              ? `<a href="${fileUrl}" target="_blank" rel="noopener" class="btn small">📥 Ochish</a>`
              : "—"
          }
          ${
            canManage
              ? ` <button type="button" class="btn small danger" data-delete-doc="${doc.id}">🗑</button>`
              : ""
          }
        </td>
      `;

      tr.querySelectorAll("[data-delete-doc]").forEach((button) => {
        button.addEventListener("click", () => deleteDoc(doc.id));
      });

      tbody.appendChild(tr);
    });
  }

  function normalizeDocType(type) {
    const value = String(type || "").toLowerCase();
    if (value === "document") return "Hujjat";
    if (value === "video") return "Video";
    if (value === "audio") return "Audio";
    if (value === "task") return "Topshiriq";
    if (value === "test") return "Test";
    return value || "Hujjat";
  }

  function openUploadCard() {
    if (state.mode !== "manage") return;
    elements.uploadCard?.classList.remove("hidden");
    elements.uploadCard?.scrollIntoView({ behavior: "smooth", block: "start" });
    elements.title?.focus();
  }

  function resetUploadForm() {
    elements.form?.reset();
    if (elements.course && state.selectedCourseId) {
      elements.course.value = state.selectedCourseId;
    }
  }

  async function uploadDocument(event) {
    event.preventDefault();
    if (state.mode !== "manage") return;

    const title = elements.title?.value.trim();
    const file = elements.file?.files?.[0];
    const courseId = elements.course?.value;
    const description = elements.description?.value.trim();

    if (!title || !file || !courseId) {
      notify("Hujjat nomi, kurs va fayl majburiy", "warning");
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
      const data = await EduAdmin.request("/materials", {
        method: "POST",
        body: formData,
        headers: {},
      });
      notify(data.message || "Hujjat yuklandi", "success");
      resetUploadForm();
      await loadDocs();
      renderDocs();
    } catch (error) {
      notify(error.message || "Hujjat yuklanmadi", "error");
    }
  }

  async function deleteDoc(id) {
    if (state.mode !== "manage") return;
    if (!confirm("Hujjatni o‘chirishni tasdiqlaysizmi?")) return;

    try {
      const data = await EduAdmin.request(`/materials/${id}`, { method: "DELETE" });
      notify(data.message || "Hujjat o‘chirildi", "success");
      await loadDocs();
      renderDocs();
    } catch (error) {
      notify(error.message || "Hujjat o‘chirilmadi", "error");
    }
  }

  async function refreshDocs() {
    state.mode = detectMode();
    toggleManageUI();
    await loadCourses();
    await loadDocs();
    renderDocs();
  }

  function notify(message, type = "info") {
    if (typeof window.notify === "function") {
      window.notify(message, type);
      return;
    }
    alert(message);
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
    return date.toLocaleString("uz-UZ");
  }

  window.deleteDoc = deleteDoc;
})();
