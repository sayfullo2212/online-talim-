let teacherCourses = [];
let activeTeacherCourse = null;

window.initTeacherDashboard = async function () {
  if (!window.EduAdmin?.requireAuth?.()) return;

  const user = window.EduAdmin?.getUser?.();
  const nameEl = document.getElementById("teacherName");
  if (nameEl && user) {
    nameEl.textContent = `${user.fullName} paneli`;
  }

  await loadTeacherCourses();
};

async function loadTeacherCourses() {
  const data = await EduAdmin.request("/courses/my");
  teacherCourses = data.courses || [];
  renderTeacherCourses();

  const first = teacherCourses.find((course) => (course.students || 0) > 0) || teacherCourses[0];
  if (first) {
    await selectTeacherCourse(first.id);
  }
}

function renderTeacherCourses() {
  const box = document.getElementById("teacherCourses");
  if (!box) return;

  if (!teacherCourses.length) {
    box.innerHTML = `<p class="empty-state">Hozircha kurs yo‘q. "Kurs qo‘shish" orqali yaratishingiz mumkin.</p>`;
    return;
  }

  box.innerHTML = teacherCourses
    .map((course) => `
      <article class="course-chip ${activeTeacherCourse?.id === course.id ? "active" : ""}" onclick="selectTeacherCourse('${course.id}')">
        <div class="badge">${escapeHtml(course.category || "IT")}</div>
        <h4 style="margin:10px 0 6px">${escapeHtml(course.title)}</h4>
        <p>${escapeHtml((course.description || "").slice(0, 120))}</p>
        <div class="badge" style="margin-top:10px">${course.students ?? 0} talaba</div>
      </article>
    `)
    .join("");
}

async function selectTeacherCourse(courseId) {
  const course = teacherCourses.find((item) => item.id === courseId);
  if (!course) return;

  activeTeacherCourse = course;
  document.getElementById("selectedCourseTitle").textContent = course.title;
  renderTeacherCourses();

  const data = await EduAdmin.request(`/courses/${courseId}/students`);
  const box = document.getElementById("studentsPanel");
  if (!box) return;

  const students = data.students || [];
  if (!students.length) {
    box.innerHTML = `<p class="empty-state">Hozircha bu kursga yozilgan talaba yo‘q.</p>`;
    return;
  }

  box.innerHTML = students
    .map((row) => `
      <div class="student-row">
        <strong>${escapeHtml(row.user.fullName)}</strong>
        <div style="margin-top:6px">
          <span class="badge">${escapeHtml(row.user.email)}</span>
          <span class="badge">${escapeHtml(row.user.role)}</span>
          <span class="badge">${new Date(row.enrolledAt).toLocaleDateString("uz-UZ")}</span>
        </div>
      </div>
    `)
    .join("");
}

window.selectTeacherCourse = selectTeacherCourse;

function escapeHtml(str) {
  if (str === null || str === undefined) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
