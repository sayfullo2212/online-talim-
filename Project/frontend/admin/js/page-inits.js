/* Ko'rish paneli — barcha menyular real bazadan (EduPublic) */

function showViewError(pageName, err) {
  const el = document.getElementById("content");
  if (!el) return;
  const box = document.createElement("div");
  box.className = "view-error-banner";
  box.style.cssText =
    "padding:16px 20px;margin:16px;background:#fef2f2;border:1px solid #fecaca;border-radius:10px;color:#b91c1c";
  box.textContent = `${pageName}: ${err.message || "Yuklash xatosi"}`;
  el.prepend(box);
}

function showStaffOnly(pageName) {
  const el = document.getElementById("content");
  if (!el || el.querySelector(".staff-only-box")) return;
  const box = document.createElement("div");
  box.className = "staff-only-box";
  box.style.cssText =
    "padding:32px;text-align:center;background:rgba(255,255,255,0.95);border-radius:12px;margin:16px;border:1px solid rgba(255,255,255,0.2)";
  box.innerHTML = `
    <h2>🔒 ${pageName}</h2>
    <p style="color:#64748b;max-width:480px;margin:12px auto">Bu bo'lim faqat xodimlar uchun. Umumiy ma'lumotlar boshqa menyularda ko'rsatiladi.</p>
    <a href="/admin/manage/login.html" style="display:inline-block;margin-top:16px;padding:12px 24px;background:#2563eb;color:#fff;border-radius:8px;text-decoration:none">Xodimlar kirishi</a>
  `;
  el.prepend(box);
}

async function safeInit(name, fn) {
  try {
    await fn();
  } catch (err) {
    console.error(`[${name}]`, err);
    showViewError(name, err);
  }
}

/* ─── Asosiy ─── */
window.initNews = () =>
  safeInit("Yangiliklar", async () => {
    const items = await ViewData.list("news");
    ViewData.fillTable("newsTable", items, [
      (_, i) => i + 1,
      "title",
      "status",
      (r) => ViewData.formatDate(r.publishedAt || r.createdAt),
      () => "—",
    ]);
    document.querySelectorAll(".overview-card strong").forEach((el, i) => {
      if (i === 0) el.textContent = items.length;
      if (i === 3)
        el.textContent = items.filter((n) => n.status === "published").length;
    });
  });

window.initOverview = () =>
  safeInit("Sayt haqida", async () => {
    const items = await ViewData.list("siteOverview");
    const target =
      document.querySelector(".overview-content") ||
      document.querySelector("section");
    if (target && items.length) {
      target.innerHTML = items
        .map(
          (s) => `<div class="overview-block" style="margin-bottom:20px;padding:20px;background:rgba(255,255,255,0.08);border-radius:12px">
          <h3>${s.icon || "📌"} ${s.title}</h3><p>${s.content}</p></div>`,
        )
        .join("");
    }
    ViewData.fillTable("moduleTable", items, [
      (_, i) => i + 1,
      "section",
      "title",
      "status",
    ]);
  });

window.initQuickMenu = () =>
  safeInit("Tezkor menyu", async () => {
    const items = await ViewData.list("quickMenuItem");
    const grid = document.querySelector(
      ".quick-grid, .quick-menu-grid, #quickMenu",
    );
    if (grid) {
      grid.innerHTML = items
        .filter((i) => i.active !== false)
        .map(
          (i) => `<a class="quick-item" href="#" onclick="loadPage('${(i.url || "").replace("#", "")}');return false" style="padding:20px;background:rgba(255,255,255,0.1);border-radius:12px;text-decoration:none;color:inherit;display:inline-block;margin:8px;min-width:120px;text-align:center">
          <div style="font-size:28px">${i.icon || "📌"}</div><strong>${i.label}</strong></a>`,
        )
        .join("");
    }
  });

window.initStatistics = () =>
  safeInit("Statistika", async () => {
    const stats = await EduPublic.stats();
    const map = {
      statTotal: stats.courses,
      statActive: stats.tests,
      statArchived: stats.news,
    };
    Object.entries(map).forEach(([id, val]) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val ?? 0;
    });
    document.querySelectorAll("[data-stat]").forEach((el) => {
      const key = el.dataset.stat;
      if (stats[key] !== undefined) el.textContent = stats[key];
    });
    ViewData.fillTable("statsTable", [
      { name: "Kurslar", value: stats.courses },
      { name: "Yangiliklar", value: stats.news },
      { name: "Testlar", value: stats.tests },
      { name: "Kutubxona", value: stats.libraryResources },
    ], ["name", "value"]);
  });

/* ─── Kurslar ─── */
window.initCourseMaterials = () =>
  safeInit("Materiallar", async () => {
    const courseId = localStorage.getItem("selectedCourseId");
    const items = await ViewData.list(
      "material",
      courseId ? { courseId } : {},
    );
    ViewData.fillTable("materialsTableBody", items, [
      (_, i) => i + 1,
      "title",
      "type",
      (r) => ViewData.formatDate(r.createdAt),
    ]);
  });

async function loadMaterialsByType(type, tbodyId) {
  const courseId = localStorage.getItem("selectedCourseId");
  const items = await ViewData.list("material", {
    type,
    ...(courseId ? { courseId } : {}),
  });
  ViewData.fillTable(tbodyId, items, [
    (_, i) => i + 1,
    "title",
    "type",
    (r) => ViewData.formatDate(r.createdAt),
    (r) =>
      r.url
        ? `<a href="${window.location.origin}${r.url}" target="_blank" rel="noopener">📥 Yuklab olish</a>`
        : "—",
  ]);
}

window.initCourseDocs = () =>
  safeInit("Hujjatlar", () => loadMaterialsByType("document", "docsTable"));
window.initCourseVideos = () =>
  safeInit("Videolar", () => loadMaterialsByType("video", "videosTable"));
window.initCourseAudio = () =>
  safeInit("Audio", () => loadMaterialsByType("audio", "audioTable"));

window.initCourseTasks = () =>
  safeInit("Topshiriqlar", async () => {
    const courseId = localStorage.getItem("selectedCourseId");
    const items = await ViewData.list("task", courseId ? { courseId } : {});
    ViewData.fillTable("assignTable", items, [
      "title",
      "description",
      "maxScore",
      "status",
    ]);
  });

window.initCourseTests = () => showStaffOnly("Test savollari (maxfiy)");

/* ─── Resurslar ─── */
window.initSubjects = () =>
  safeInit("Fanlar", async () => {
    const items = await ViewData.list("subject");
    ViewData.fillTable("subjectsTable", items, [
      (_, i) => i + 1,
      "name",
      "code",
      "status",
    ]);
  });

window.initLibrary = () =>
  safeInit("Kutubxona", async () => {
    const items = await ViewData.list("libraryResource");
    ViewData.fillCards("libraryGrid", items, (r) => `
      <div class="resource-card"><h4>${r.title}</h4><span class="badge">${r.type}</span><p>${r.description || ""}</p></div>`);
  });

/* ─── Testlar ─── */
window.initAutomaticTest = () =>
  safeInit("Testlar", async () => {
    const items = await ViewData.list("test");
    ViewData.fillTable("testTableBody", items, [
      (_, i) => i + 1,
      "title",
      "type",
      "passingScore",
      "status",
      () => "—",
    ]);
    const total = document.getElementById("statTotal");
    const active = document.getElementById("statActive");
    if (total) total.textContent = items.length;
    if (active)
      active.textContent = items.filter((t) => t.status === "active").length;
  });

window.initTestResults = () => showStaffOnly("Test natijalari");
window.initScoreSystem = () =>
  safeInit("Ball tizimi", async () => {
    const items = await ViewData.list("gradingRule");
    ViewData.fillTable("ballTableBody", items, [
      "name",
      "minScore",
      "maxScore",
      "gradeLabel",
    ]);
  });

/* ─── Sertifikatlar ─── */
window.initCertGenerate = () =>
  safeInit("Sertifikatlar", async () => {
    const items = await ViewData.list("certificate");
    ViewData.fillTable("certTable", items, [
      "title",
      "code",
      () => "●●●●",
      (r) => ViewData.formatDate(r.issuedAt),
    ]);
  });

window.initCertPdf = window.initCertGenerate;
window.initCertQr = window.initCertGenerate;
window.initCertLinkedin = window.initCertGenerate;

window.initCertStats = () =>
  safeInit("Sertifikat statistikasi", async () => {
    const data = await EduPublic.reports();
    const el = document.getElementById("certTotal");
    if (el) el.textContent = data.certificates || 0;
    ViewData.fillTable("certTable", [], ["title", "code"]);
  });

/* ─── Hisobot ─── */
window.initUsers = () =>
  safeInit("Foydalanuvchilar", async () => {
    const data = await EduPublic.reports();
    const total = document.getElementById("totalUsers");
    if (total) total.textContent = data.userStats?.total ?? "—";
    ViewData.fillTable("usersTable", [], [
      () => "—",
      () => "Maxfiylik himoyasi",
      () => "—",
      () => "—",
    ]);
  });

window.initCoursesStats = () =>
  safeInit("Kurslar statistikasi", async () => {
    const data = await EduPublic.reports();
    ViewData.fillTable("coursesTable", data.courses || [], [
      "title",
      "students",
      "materials",
      "tests",
      "status",
    ]);
  });

window.initPersonalActivity = () =>
  safeInit("Faollik", async () => {
    const data = await EduPublic.reports();
    ViewData.fillTable("activityTable", data.activities || [], [
      "action",
      "entityType",
      (r) => ViewData.formatDate(r.createdAt),
    ]);
  });

/* ─── Chat ─── */
window.initChatSimple = () =>
  safeInit("Chat", async () => {
    const items = await ViewData.list("chatMessage", { type: "simple" });
    const box = document.getElementById("chatMessages");
    if (box) {
      box.innerHTML =
        items.map((m) => `<div class="msg">💬 ${m.message}</div>`).join("") ||
        "<p>Xabarlar yo‘q</p>";
    }
  });

window.initChatGroups = () =>
  safeInit("Guruh chat", async () => {
    const rooms = await ViewData.list("chatRoom");
    ViewData.fillTable("groupsTable", rooms, ["name", "type", "status"]);
  });

window.initChatAi = () =>
  safeInit("AI Chat", async () => {
    const items = await ViewData.list("chatMessage", { type: "ai" });
    const box = document.getElementById("aiChat");
    if (box) {
      box.innerHTML = items
        .map((m) => `<div class="ai-msg">🤖 ${m.message}</div>`)
        .join("");
    }
  });

/* ─── Bildirishnomalar ─── */
async function loadNotifications(type) {
  const items = await ViewData.list("notification", type ? { type } : {});
  const tables = ["notifTable", "annTbody", "ntrTbody"];
  for (const id of tables) {
    if (document.getElementById(id)) {
      ViewData.fillTable(id, items, [
        "title",
        (r) => (r.body || "").slice(0, 60),
        "type",
        (r) => ViewData.formatDate(r.createdAt),
      ]);
      break;
    }
  }
}

window.initNotifCourse = () => safeInit("Kurs bildirishnomalari", () => loadNotifications("course"));
window.initNotifResource = () => safeInit("Resurs bildirishnomalari", () => loadNotifications("resource"));
window.initNotifTest = () => safeInit("Test bildirishnomalari", () => loadNotifications("test"));
window.initNotifAdmin = () => safeInit("Admin e’lonlari", () => loadNotifications("admin"));

/* ─── Tizim (maxfiy) ─── */
window.initSuperadmin = () => showStaffOnly("Superadmin");
window.initAdmin = () => showStaffOnly("Admin boshqaruvi");
window.initRoles = () => showStaffOnly("Rollar va huquqlar");
window.initSecurity = () => showStaffOnly("Xavfsizlik sozlamalari");
window.initLogs = () => showStaffOnly("Tizim loglari");
window.initBackup = () => showStaffOnly("Zaxira nusxa");
window.initSettings = () => showStaffOnly("Umumiy sozlamalar");

/* ─── Faollik ─── */
window.initGamification = () =>
  safeInit("Gamifikatsiya", async () => {
    const items = await ViewData.list("gamificationBadge");
    ViewData.fillTable("leaderboard", items, [
      (_, i) => i + 1,
      "name",
      "points",
      "status",
    ]);
    ViewData.fillCards("badgesGrid", items, (b) => `
      <div class="badge-card">${b.icon || "🏅"} <h4>${b.name}</h4><p>${b.points} ball</p></div>`);
  });

window.initForum = () =>
  safeInit("Forum", async () => {
    const items = await ViewData.list("forumTopic");
    ViewData.fillTable("forumTopics", items, [
      "title",
      "status",
      (r) => ViewData.formatDate(r.createdAt),
    ]);
  });
