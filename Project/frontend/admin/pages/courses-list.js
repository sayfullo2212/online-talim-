/* Kurslar sahifasi: public ko‘rish + staff CRUD */

const courseState = {
  items: [],
  filtered: [],
  staffMode: false,
  role: null,
  editingId: null,
};

window.initCoursesList = async function () {
  courseState.staffMode = Boolean(window.EduAdmin?.isAuthenticated?.());
  courseState.role = window.EduAdmin?.getUser?.()?.role || null;

  document.getElementById("addCourse")?.addEventListener("click", openCourseModal);
  document.getElementById("saveCourseBtn")?.addEventListener("click", saveNewCourse);
  document.getElementById("updateCourseBtn")?.addEventListener("click", saveEditedCourse);
  document.getElementById("applyCourseFilter")?.addEventListener("click", applyFilters);
  document.getElementById("refreshCourses")?.addEventListener("click", loadCourses);
  document.getElementById("searchCourse")?.addEventListener("input", applyFilters);
  document.getElementById("statusFilter")?.addEventListener("change", applyFilters);
  document.getElementById("exportCoursesPdf")?.addEventListener("click", () => window.print());
  document.getElementById("exportCoursesXls")?.addEventListener("click", exportCoursesXls);
  document.getElementById("printCoursesTable")?.addEventListener("click", () => window.print());

  if (!courseState.staffMode) {
    document.getElementById("addCourse")?.remove();
  }

  await loadCourses();
};

async function loadCourses() {
  const data = courseState.staffMode
    ? await EduAdmin.request("/courses/my")
    : await EduPublic.courses();

  courseState.items = data.courses || [];
  applyFilters();
}

function applyFilters() {
  const q = (document.getElementById("searchCourse")?.value || "").toLowerCase().trim();
  const status = document.getElementById("statusFilter")?.value || "";

  courseState.filtered = courseState.items.filter((course) => {
    const haystack = [course.title, course.description, course.category, course.teacher]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    const matchesQuery = !q || haystack.includes(q);
    const matchesStatus = !status || course.status === status;
    return matchesQuery && matchesStatus;
  });

  renderCourses();
}

function renderCourses() {
  const tbody = document.getElementById("coursesTable");
  if (!tbody) return;

  if (!courseState.filtered.length) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;padding:20px">Kurslar topilmadi</td></tr>`;
    return;
  }

  tbody.innerHTML = courseState.filtered
    .map((course, index) => {
      const canEdit = courseState.staffMode;
      const canDelete = courseState.staffMode && courseState.role === "ADMIN";
      const actions = [];

      actions.push(`<button class="action-btn edit" onclick="openCourseDetail('${course.id}')">Ko‘rish</button>`);

      if (canEdit) {
        actions.push(`<button class="action-btn edit" onclick="openEditCourse('${course.id}')">Tahrirlash</button>`);
      }

      if (canDelete) {
        actions.push(`<button class="action-btn delete" onclick="deleteCourse('${course.id}')">O‘chirish</button>`);
      }

      const statusClass = course.status === "active" ? "active" : "inactive";

      return `
        <tr>
          <td>${index + 1}</td>
          <td>${escapeHtml(course.title)}</td>
          <td>${escapeHtml(course.category || "—")}</td>
          <td>${escapeHtml(course.teacher || "—")}</td>
          <td>${course.students ?? 0}</td>
          <td><span class="status ${statusClass}">${course.status === "active" ? "Faol" : "Nofaol"}</span></td>
          <td>${actions.join(" ")}</td>
        </tr>
      `;
    })
    .join("");
}

function openCourseModal() {
  courseState.editingId = null;
  document.getElementById("newCourseTitle").value = "";
  document.getElementById("newCourseDescription").value = "";
  document.getElementById("newCoursePrice").value = "";
  document.getElementById("newCourseImageUrl").value = "";
  document.getElementById("newCourseCategory").value = "";
  document.getElementById("newCourseLevel").value = "beginner";
  document.getElementById("newCourseTeacher").value = "";
  document.getElementById("addCourseModal")?.classList.remove("hidden");
}

function closeCourseModal() {
  document.getElementById("addCourseModal")?.classList.add("hidden");
}

function openEditCourse(courseId) {
  const course = courseState.items.find((item) => item.id === courseId);
  if (!course) return;

  courseState.editingId = courseId;
  document.getElementById("editCourseTitle").value = course.title || "";
  document.getElementById("editCourseDescription").value = course.description || "";
  document.getElementById("editCoursePrice").value = course.price || "";
  document.getElementById("editCourseImageUrl").value = course.imageUrl || "";
  document.getElementById("editCourseStatus").value = course.status || "active";
  document.getElementById("editCourseCategory").value = course.category || "";
  document.getElementById("editCourseTeacher").value = course.teacher || "";
  document.getElementById("editCourseStart").value = course.startDate || "";
  document.getElementById("editCourseEnd").value = course.endDate || "";
  document.getElementById("editCourseDuration").value = course.duration || "";
  document.getElementById("editCourseLevel").value = course.level || "beginner";
  document.getElementById("editCourseModal")?.classList.remove("hidden");
}

function closeEditCourseModal() {
  document.getElementById("editCourseModal")?.classList.add("hidden");
}

async function saveNewCourse() {
  if (!courseState.staffMode) return;

  const payload = buildCoursePayload("new");
  try {
    await EduAdmin.request("/courses", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    closeCourseModal();
    await loadCourses();
  } catch (error) {
    alert(error.message || "Kurs qo‘shishda xatolik");
  }
}

async function saveEditedCourse() {
  if (!courseState.staffMode || !courseState.editingId) return;

  const payload = buildCoursePayload("edit");
  try {
    await EduAdmin.request(`/courses/${courseState.editingId}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    });
    closeEditCourseModal();
    await loadCourses();
  } catch (error) {
    alert(error.message || "Kursni yangilashda xatolik");
  }
}

function buildCoursePayload(prefix) {
  const title =
    document.getElementById(`${prefix === "new" ? "new" : "edit"}CourseTitle`).value.trim();
  const description =
    document.getElementById(`${prefix === "new" ? "new" : "edit"}CourseDescription`).value.trim();
  const priceRaw =
    document.getElementById(`${prefix === "new" ? "new" : "edit"}CoursePrice`).value;
  const imageUrl =
    document.getElementById(`${prefix === "new" ? "new" : "edit"}CourseImageUrl`).value.trim();

  const payload = {
    title,
    description,
    price: Number(priceRaw),
    imageUrl: imageUrl || undefined,
  };

  if (prefix === "new") {
    const category = document.getElementById("newCourseCategory").value.trim();
    const level = document.getElementById("newCourseLevel").value;
    const teacher = document.getElementById("newCourseTeacher").value.trim();
    payload.category = category || undefined;
    payload.level = level || undefined;
    payload.teacher = teacher || undefined;
    return payload;
  }

  const status = document.getElementById("editCourseStatus").value;
  const category = document.getElementById("editCourseCategory").value.trim();
  const teacher = document.getElementById("editCourseTeacher").value.trim();
  const startDate = document.getElementById("editCourseStart").value;
  const endDate = document.getElementById("editCourseEnd").value;
  const durationRaw = document.getElementById("editCourseDuration").value;
  const level = document.getElementById("editCourseLevel").value;

  return {
    ...payload,
    status: status || undefined,
    category: category || undefined,
    teacher: teacher || undefined,
    startDate: startDate || undefined,
    endDate: endDate || undefined,
    duration: durationRaw ? Number(durationRaw) : undefined,
    level: level || undefined,
  };
}

async function deleteCourse(courseId) {
  if (courseState.role !== "ADMIN") return;
  if (!confirm("Kursni o‘chirishni tasdiqlaysizmi?")) return;
  try {
    await EduAdmin.request(`/courses/${courseId}`, { method: "DELETE" });
    await loadCourses();
  } catch (error) {
    alert(error.message || "O‘chirish xatosi");
  }
}

function exportCoursesXls() {
  const rows = courseState.filtered;
  const htmlRows = rows
    .map(
      (course, index) => `
        <tr>
          <td>${index + 1}</td>
          <td>${escapeHtml(course.title)}</td>
          <td>${escapeHtml(course.category || "—")}</td>
          <td>${escapeHtml(course.teacher || "—")}</td>
          <td>${course.students ?? 0}</td>
          <td>${course.status === "active" ? "Faol" : "Nofaol"}</td>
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
              <th>Kurs nomi</th>
              <th>Kategoriya</th>
              <th>O‘qituvchi</th>
              <th>Talabalar soni</th>
              <th>Status</th>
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
  a.download = `courses-${new Date().toISOString().slice(0, 10)}.xls`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

async function openCourseDetail(courseId) {
  if (courseState.staffMode) {
    // staff uchun ko‘rsatish faqat kursni tahrirlashga yordam beradi
    openEditCourse(courseId);
    return;
  }

  localStorage.setItem("selectedCourseId", courseId);
  localStorage.setItem("loadPage", "student-dashboard");
  window.location.reload();
}

function escapeHtml(str) {
  if (str === null || str === undefined) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

window.openCourseModal = openCourseModal;
window.closeCourseModal = closeCourseModal;
window.closeEditCourseModal = closeEditCourseModal;
window.openEditCourse = openEditCourse;
window.deleteCourse = deleteCourse;
window.openCourseDetail = openCourseDetail;
