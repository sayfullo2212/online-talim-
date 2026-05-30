let studentCatalog = [];
let studentMyCourses = [];
let selectedCourse = null;

window.initStudentDashboard = async function () {
  const user = EduAPI.getUser();
  const nameEl = document.getElementById("studentName");
  if (nameEl && user) {
    nameEl.textContent = `Xush kelibsiz, ${user.fullName}`;
  }

  document.getElementById("studentSearch")?.addEventListener("input", renderCatalog);

  await Promise.all([loadCatalog(), loadMyCourses()]);
};

async function loadCatalog() {
  const data = await EduPublic.courses();
  studentCatalog = data.courses || [];
  document.getElementById("catalogCount").textContent = String(studentCatalog.length);
  renderCatalog();

  const saved = localStorage.getItem("selectedCourseId");
  const startId = saved || studentCatalog[0]?.id;
  if (startId) {
    await selectCourse(startId);
  }
}

async function loadMyCourses() {
  if (!EduAPI.isAuthenticated()) {
    studentMyCourses = [];
    renderMyCourses();
    return;
  }

  try {
    const data = await EduAPI.apiRequest("/courses/my");
    studentMyCourses = data.courses || [];
    document.getElementById("myCourseCount").textContent = String(studentMyCourses.length);
    document.getElementById("enrolledCount").textContent = String(studentMyCourses.length);
    renderMyCourses();
    renderCatalog();
  } catch (error) {
    console.error(error);
  }
}

function renderCatalog() {
  const grid = document.getElementById("catalogGrid");
  if (!grid) return;

  const q = (document.getElementById("studentSearch")?.value || "").toLowerCase().trim();
  const enrolledIds = new Set(studentMyCourses.map((c) => c.id));
  const courses = studentCatalog.filter((course) =>
    !q || [course.title, course.category, course.teacher]
      .filter(Boolean)
      .some((val) => String(val).toLowerCase().includes(q)),
  );

  if (!courses.length) {
    grid.innerHTML = `<p class="empty-state">Kurs topilmadi.</p>`;
    return;
  }

  grid.innerHTML = courses
    .map((course) => {
      const active = selectedCourse?.id === course.id ? "active" : "";
      const enrolled = enrolledIds.has(course.id);
      return `
        <article class="course-card ${active}" onclick="selectStudentCourse('${course.id}')">
          <div>
            <div class="badge">${escapeHtml(course.category || "IT")}</div>
            <h4>${escapeHtml(course.title)}</h4>
            <p>${escapeHtml((course.description || "").slice(0, 120))}</p>
          </div>
          <div class="course-meta">
            <span class="badge">${course.students ?? 0} talaba</span>
            <span class="badge">${course.level || "beginner"}</span>
            <span class="badge">${enrolled ? "Yozilgan" : "Ochiq"}</span>
          </div>
        </article>
      `;
    })
    .join("");
}

function renderMyCourses() {
  const box = document.getElementById("myCoursesList");
  if (!box) return;
  if (!studentMyCourses.length) {
    box.innerHTML = `<p class="empty-state">Hozircha yozilgan kurs yo‘q.</p>`;
    return;
  }

  box.innerHTML = studentMyCourses
    .map(
      (course) => `
        <div class="mini-card">
          <div class="badge">${escapeHtml(course.category || "IT")}</div>
          <h4 style="margin:10px 0 6px">${escapeHtml(course.title)}</h4>
          <p>${escapeHtml((course.description || "").slice(0, 120))}</p>
        </div>
      `,
    )
    .join("");
}

async function selectCourse(courseId) {
  localStorage.setItem("selectedCourseId", courseId);
  const response = await EduPublic.course(courseId);
  selectedCourse = response.course;
  renderCatalog();
  renderCourseDetail();
}

window.selectStudentCourse = selectCourse;

function renderCourseDetail() {
  const box = document.getElementById("courseDetail");
  if (!box) return;
  if (!selectedCourse) {
    box.innerHTML = `<p class="empty-state">Kurs tanlanmadi.</p>`;
    return;
  }

  const enrolled = studentMyCourses.some((course) => course.id === selectedCourse.id);
  const guestMode = !EduAPI.isAuthenticated();
  const materials = selectedCourse.materials || [];
  const tasks = selectedCourse.tasks || [];
  const tests = selectedCourse.tests || [];

  box.innerHTML = `
    <div class="detail-card">
      <div class="badge">${escapeHtml(selectedCourse.category || "IT")}</div>
      <h3 style="margin:12px 0 8px">${escapeHtml(selectedCourse.title)}</h3>
      <p>${escapeHtml(selectedCourse.description || "")}</p>
      <div class="course-meta">
        <span class="badge">${selectedCourse.students ?? 0} talaba</span>
        <span class="badge">${selectedCourse.level || "beginner"}</span>
        <span class="badge">${selectedCourse.teacher || "—"}</span>
      </div>
    </div>

    <div class="detail-card">
      <h4 style="margin:0 0 10px">Materiallar</h4>
      ${materials.length ? materials.map((m) => `
        <div style="margin-bottom:10px">
          <strong>${escapeHtml(m.title)}</strong>
          <div class="badge">${escapeHtml(m.type)}</div>
        </div>
      `).join("") : "<p class='empty-state'>Materiallar yo‘q.</p>"}
    </div>

    <div class="detail-card">
      <h4 style="margin:0 0 10px">Topshiriqlar va testlar</h4>
      <p><strong>${tasks.length}</strong> ta topshiriq, <strong>${tests.length}</strong> ta test</p>
    </div>

    <div class="detail-actions">
      <button class="btn-primary" ${enrolled ? "disabled" : ""} onclick="enrollSelectedCourse()">
        ${enrolled ? "Kursga yozilgansiz" : guestMode ? "Kirish va yozilish" : "Kursga yozilish"}
      </button>
      <button class="btn-soft" onclick="localStorage.setItem('loadPage','courses-list');location.reload()">Kurslar ro‘yxati</button>
    </div>
  `;
}

window.enrollSelectedCourse = async function () {
  if (!selectedCourse) return;

  if (!EduAPI.isAuthenticated()) {
    localStorage.setItem("selectedCourseId", selectedCourse.id);
    localStorage.setItem("loadPage", "student-dashboard");
    window.location.href = "/admin/manage/login.html?role=student";
    return;
  }

  try {
    await EduAPI.apiRequest(`/courses/${selectedCourse.id}/enroll`, {
      method: "POST",
      body: JSON.stringify({}),
    });
    await loadMyCourses();
    await selectCourse(selectedCourse.id);
    alert("Kursga yozildingiz");
  } catch (error) {
    alert(error.message || "Yozilishda xatolik");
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
