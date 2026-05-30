/* ONLINE TA'LIM — KO'RISH PANELI (ochiq sayt, login shart emas) */

const content = document.getElementById("content");
const menuLinks = document.querySelectorAll(".menu a");
const PAGES_BASE = "/admin/pages/";
const shellNav = document.getElementById("shellNav");
const menuToggle = document.getElementById("menuToggle");
const profileToggle = document.getElementById("profileToggle");
const profileMenu = document.getElementById("profileMenu");
const profileGuestActions = document.getElementById("profileGuestActions");
const profileAuthActions = document.getElementById("profileAuthActions");
const profileLogoutBtn = document.getElementById("profileLogoutBtn");
const profileName = document.getElementById("profileName");
const profileRole = document.getElementById("profileRole");
const profileEmail = document.getElementById("profileEmail");
const profileAvatar = document.getElementById("profileAvatar");
const ADMIN_TOKEN_KEY = "edu_admin_token";
const ADMIN_USER_KEY = "edu_admin_user";
const STUDENT_TOKEN_KEY = "edu_auth_token";
const STUDENT_USER_KEY = "edu_auth_user";

function isManageShell() {
  return window.location.pathname.includes("/manage/");
}

function getShellAuth() {
  return isManageShell() ? window.EduAdmin : window.EduAPI;
}

function readStoredUser() {
  const storage = isManageShell() ? sessionStorage : localStorage;
  const tokenKey = isManageShell() ? ADMIN_TOKEN_KEY : STUDENT_TOKEN_KEY;
  const userKey = isManageShell() ? ADMIN_USER_KEY : STUDENT_USER_KEY;
  const token = storage.getItem(tokenKey);
  const rawUser = storage.getItem(userKey);
  let user = null;
  if (rawUser) {
    try {
      user = JSON.parse(rawUser);
    } catch {
      user = null;
    }
  }
  return {
    token,
    user,
  };
}

function clearStoredAuth() {
  sessionStorage.removeItem(ADMIN_TOKEN_KEY);
  sessionStorage.removeItem(ADMIN_USER_KEY);
  localStorage.removeItem(STUDENT_TOKEN_KEY);
  localStorage.removeItem(STUDENT_USER_KEY);
}

function updateShellHeaderHeight() {
  const header = document.querySelector(".top-header");
  if (!header) return;
  document.documentElement.style.setProperty(
    "--shell-header-height",
    `${header.offsetHeight}px`,
  );
}

function closeShellOverlays() {
  document.body.classList.remove("nav-open");
  shellNav?.setAttribute("aria-hidden", "true");
  menuToggle?.setAttribute("aria-expanded", "false");
  profileMenu?.classList.remove("open");
  profileMenu?.setAttribute("aria-hidden", "true");
  profileToggle?.setAttribute("aria-expanded", "false");
}

function getCurrentRole() {
  const auth = getShellAuth();
  const stored = readStoredUser();
  return auth?.getUser?.()?.role || stored.user?.role || "GUEST";
}

function parsePageFromOnclick(onclick) {
  const match = String(onclick || "").match(/loadPage\('([^']+)'\)/);
  return match ? match[1] : "";
}

function getAllowedPages() {
  const role = getCurrentRole();
  const manage = isManageShell();

  if (manage && role === "ADMIN") {
    return null;
  }

  const sharedPublic = new Set([
    "dashboard",
    "overview",
    "news",
    "quick-menu",
    "statistics",
    "courses-list",
    "course-materials",
    "course-docs",
    "course-videos",
    "course-audio",
    "course-tasks",
    "library",
    "chat-simple",
    "chat-groups",
    "chat-ai",
    "notif-course",
    "notif-resource",
    "notif-admin",
    "forum",
    "cert-generate",
    "cert-pdf",
    "cert-qr",
    "cert-linkedin",
  ]);

  if (!manage) {
    return role === "STUDENT" ? sharedPublic : sharedPublic;
  }

  const teacherPages = new Set([
    ...sharedPublic,
    "course-tests",
    "subjects",
    "auto-tests",
    "test-results",
    "grading",
    "courses-stats",
    "personal-activity",
    "notif-test",
    "gamification",
  ]);

  return role === "TEACHER" ? teacherPages : new Set(["dashboard"]);
}

function applyRoleMenuVisibility() {
  const allowed = getAllowedPages();
  if (!allowed) {
    document.querySelectorAll(".menu li").forEach((li) => {
      li.style.display = "";
    });
    return;
  }

  document.querySelectorAll(".menu li").forEach((li) => {
    const pages = Array.from(li.querySelectorAll("a[onclick]"))
      .map((anchor) => parsePageFromOnclick(anchor.getAttribute("onclick")))
      .filter(Boolean);

    const hasAllowedPage = pages.some((page) => allowed.has(page));
    li.style.display = hasAllowedPage ? "" : "none";

    li.querySelectorAll(":scope li").forEach((subLi) => {
      const anchor = subLi.querySelector(":scope > a[onclick]");
      if (!anchor) return;
      const page = parsePageFromOnclick(anchor.getAttribute("onclick"));
      if (page && !allowed.has(page)) {
        subLi.style.display = "none";
      }
    });
  });
}

function syncProfileMenu() {
  const auth = getShellAuth();
  const stored = readStoredUser();
  const user = auth?.getUser?.() || stored.user || null;
  const loggedIn = Boolean(user);

  if (profileName) profileName.textContent = loggedIn ? user.fullName || "Foydalanuvchi" : "Mehmon";
  if (profileRole) profileRole.textContent = loggedIn ? (user.role || "STUDENT") : "Kirish kerak";
  if (profileEmail) {
    profileEmail.textContent = loggedIn
      ? user.email || ""
      : isManageShell()
        ? "Boshqarish paneliga kirish uchun profilni oching"
        : "Login qilish yoki profilni tanlash uchun oching";
  }
  if (profileAvatar) {
    profileAvatar.textContent = loggedIn
      ? String(user.fullName || "U").trim().charAt(0).toUpperCase()
      : "U";
  }
  if (profileGuestActions) profileGuestActions.classList.toggle("hidden", loggedIn);
  if (profileAuthActions) profileAuthActions.classList.toggle("hidden", !loggedIn);
  if (profileLogoutBtn) profileLogoutBtn.classList.toggle("hidden", !loggedIn);
  if (profileToggle) {
    profileToggle.title = loggedIn
      ? `${user.fullName || "Profil"}`
      : "Profil va kirish";
  }
}

function wireShellChrome() {
  updateShellHeaderHeight();
  syncProfileMenu();
  applyRoleMenuVisibility();

  menuToggle?.addEventListener("click", () => {
    const open = !document.body.classList.contains("nav-open");
    document.body.classList.toggle("nav-open", open);
    shellNav?.setAttribute("aria-hidden", String(!open));
    menuToggle.setAttribute("aria-expanded", String(open));
    profileMenu?.classList.remove("open");
    profileMenu?.setAttribute("aria-hidden", "true");
    profileToggle?.setAttribute("aria-expanded", "false");
  });

  profileToggle?.addEventListener("click", () => {
    const open = !profileMenu?.classList.contains("open");
    profileMenu?.classList.toggle("open", open);
    profileMenu?.setAttribute("aria-hidden", String(!open));
    profileToggle?.setAttribute("aria-expanded", String(open));
    document.body.classList.remove("nav-open");
    shellNav?.setAttribute("aria-hidden", "true");
    menuToggle?.setAttribute("aria-expanded", "false");
  });

  profileLogoutBtn?.addEventListener("click", () => {
    const auth = getShellAuth();
    auth?.logout?.() || auth?.clearAuth?.();
    clearStoredAuth();
    window.location.href = "/admin/login.html";
  });

  document.addEventListener("click", (event) => {
    const target = event.target;
    if (!target) return;

    const clickedInsideProfile =
      profileMenu?.contains(target) ||
      profileToggle?.contains(target);
    const clickedInsideNav =
      shellNav?.contains(target) ||
      menuToggle?.contains(target);

    if (!clickedInsideProfile) {
      profileMenu?.classList.remove("open");
      profileMenu?.setAttribute("aria-hidden", "true");
      profileToggle?.setAttribute("aria-expanded", "false");
    }
    if (!clickedInsideNav) {
      document.body.classList.remove("nav-open");
      shellNav?.setAttribute("aria-hidden", "true");
      menuToggle?.setAttribute("aria-expanded", "false");
    }
  });

  window.addEventListener("resize", updateShellHeaderHeight);
  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeShellOverlays();
  });
}

function loadPage(page) {
  closeShellOverlays();
  fetch(`${PAGES_BASE}${page}.html`)
    .then((response) => {
      if (!response.ok) throw new Error("Sahifa topilmadi");
      return response.text();
    })
    .then((html) => {
      content.innerHTML = html;
      setTimeout(() => {
        runPageInit(page);
        setActiveMenu(page);
      }, 50);
    })
    .catch((error) => {
      console.error(error);
      content.innerHTML = `
        <div style="padding:40px;color:#ff4d4f;font-size:18px">
          ❌ Sahifa yuklanmadi: <b>${page}</b>
        </div>`;
    });
}

function runPageInit(page) {
  const pageInitMap = {
    dashboard: window.initDashboard,
    "student-dashboard": window.initStudentDashboard,
    "teacher-dashboard": window.initTeacherDashboard,
    overview: window.initOverview,
    "quick-menu": window.initQuickMenu,
    statistics: window.initStatistics,
    news: window.initNews,
    "courses-list": window.initCoursesList,
    "course-materials": window.initCourseMaterials,
    "course-docs": window.initCourseDocs,
    "course-videos": window.initCourseVideos,
    "course-audio": window.initCourseAudio,
    "course-tasks": window.initCourseTasks,
    "course-tests": window.initCourseTests,
    subjects: window.initSubjects,
    library: window.initLibrary,
    "auto-tests": window.initAutomaticTest,
    "test-results": window.initTestResults,
    grading: window.initScoreSystem,
    "cert-generate": window.initCertGenerate,
    "cert-pdf": window.initCertPdf,
    "cert-qr": window.initCertQr,
    "cert-linkedin": window.initCertLinkedin,
    users: window.initUsers,
    "courses-stats": window.initCoursesStats,
    "cert-stats": window.initCertStats,
    "personal-activity": window.initPersonalActivity,
    "chat-simple": window.initChatSimple,
    "chat-groups": window.initChatGroups,
    "chat-ai": window.initChatAi,
    "notif-course": window.initNotifCourse,
    "notif-resource": window.initNotifResource,
    "notif-test": window.initNotifTest,
    "notif-admin": window.initNotifAdmin,
    gamification: window.initGamification,
    forum: window.initForum,
  };

  const initFn = pageInitMap[page];
  if (initFn) initFn().catch((err) => console.error(`❌ ${page}:`, err));
}

function setActiveMenu(page) {
  menuLinks.forEach((link) => {
    link.classList.remove("active");
    const onclick = link.getAttribute("onclick");
    if (onclick && onclick.includes(page)) link.classList.add("active");
  });
}

function updatePublicFooter() {
  const dateEl = document.querySelector(".footer-center .small strong");
  if (dateEl) {
    dateEl.textContent = new Date().toLocaleString("uz-UZ", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  }
  EduPublic?.stats()
    .then((s) => {
      const statusEl = document.querySelector(".footer-right .small strong");
      if (statusEl && s.database) statusEl.textContent = "Faol · DB ulandi";
    })
    .catch(() => {});
}

window.addEventListener("DOMContentLoaded", () => {
  wireShellChrome();
  updatePublicFooter();
  const saved = localStorage.getItem("loadPage");
  if (saved) {
    localStorage.removeItem("loadPage");
    loadPage(saved);
  } else if (
    !isManageShell() &&
    window.EduAPI?.isAuthenticated() &&
    window.EduAPI.getUser()?.role === "STUDENT"
  ) {
    loadPage("student-dashboard");
  } else {
    loadPage("dashboard");
  }
});

window.loadPage = loadPage;
window.closeShellOverlays = closeShellOverlays;
