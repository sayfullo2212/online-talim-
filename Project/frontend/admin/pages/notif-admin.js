/* =========================================================
   ADMIN ANNOUNCEMENTS — Tebis.Edu.uz (Frontend demo)
   - Tasdiqlash (confirm) + Toast xabarlar
   - CRUD + Filter/Sort + Export demo
   - LocalStorage (backendga tayyor)
========================================================= */

(function () {
  "use strict";

  // ====== CONFIG ======
  const STORAGE_KEY = "tebis_admin_announcements_v1";
  const API_BASE_URL = "http://localhost:5000/api"; // keyin ishlatasiz

  // ====== DOM ======
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => Array.from(root.querySelectorAll(s));

  const el = {
    tbody: $("#annTbody"),
    hint: $("#listHint"),

    statTotal: $("#statTotal"),
    statPublished: $("#statPublished"),
    statDraft: $("#statDraft"),
    statArchived: $("#statArchived"),
    statUnread: $("#statUnread"),

    search: $("#searchInput"),
    statusFilter: $("#statusFilter"),
    priorityFilter: $("#priorityFilter"),
    sortBy: $("#sortBy"),

    chipBtns: $$(".chip"),
    customRange: $("#customRange"),
    dateFrom: $("#dateFrom"),
    dateTo: $("#dateTo"),
    btnApplyDate: $("#btnApplyDate"),

    btnNew: $("#btnNew"),
    btnRefresh: $("#btnRefresh"),
    btnMarkAllRead: $("#btnMarkAllRead"),

    btnPDF: $("#btnPDF"),
    btnXLS: $("#btnXLS"),
    btnPrint: $("#btnPrint"),

    checkAll: $("#checkAll"),
    btnBulkPublish: $("#btnBulkPublish"),
    btnBulkArchive: $("#btnBulkArchive"),
    btnBulkDelete: $("#btnBulkDelete"),

    modalBackdrop: $("#modalBackdrop"),
    btnCloseModal: $("#btnCloseModal"),
    modalTitle: $("#modalTitle"),

    mTitle: $("#mTitle"),
    mStatus: $("#mStatus"),
    mPriority: $("#mPriority"),
    mTags: $("#mTags"),
    mBody: $("#mBody"),

    btnPreview: $("#btnPreview"),
    btnSaveDraft: $("#btnSaveDraft"),
    btnPublish: $("#btnPublish"),
    previewBox: $("#previewBox"),
    previewBody: $("#previewBody"),

    toastStack: $("#toastStack"),
  };

  // ====== STATE ======
  let items = [];
  let view = [];
  let activeDateRange = null; // {from: Date|null, to: Date|null}
  let editingId = null;

  // ====== UTILS ======
  const uid = () => "ANN-" + Math.random().toString(16).slice(2) + "-" + Date.now();

  function nowISODate() {
    const d = new Date();
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}`;
  }

  function parseDateSafe(s) {
    if (!s) return null;
    const d = new Date(s);
    return isNaN(d.getTime()) ? null : d;
  }

  function formatDate(s) {
    const d = parseDateSafe(s);
    if (!d) return "-";
    const dd = String(d.getDate()).padStart(2, "0");
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const yyyy = d.getFullYear();
    return `${dd}.${mm}.${yyyy}`;
  }

  function priorityRank(p) {
    if (p === "high") return 3;
    if (p === "normal") return 2;
    return 1;
  }

  function statusLabel(s) {
    if (s === "published") return "Published";
    if (s === "draft") return "Draft";
    return "Archived";
  }

  function confirmAction(title, msg) {
    return window.confirm(`${title}\n\n${msg}`);
  }

  function toast(title, msg, meta = "") {
    const node = document.createElement("div");
    node.className = "toast";
    node.innerHTML = `
      <div class="t-title">${escapeHtml(title)}</div>
      <div class="t-msg">${escapeHtml(msg)}</div>
      ${meta ? `<div class="t-meta">${escapeHtml(meta)}</div>` : ""}
    `;
    el.toastStack.appendChild(node);
    setTimeout(() => {
      node.style.opacity = "0";
      node.style.transform = "translateY(6px)";
      node.style.transition = "0.25s";
      setTimeout(() => node.remove(), 250);
    }, 2600);
  }

  function escapeHtml(str) {
    return String(str)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  // ====== STORAGE ======
  function loadStorage() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }

  function saveStorage() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }

  function seedIfEmpty() {
    if (items.length) return;

    items = [
      {
        id: uid(),
        title: "Tizim profilaktikasi: yakshanba 02:00",
        body: "Yakshanba kuni 02:00–03:00 oralig‘ida tizimda rejalashtirilgan texnik ishlar bo‘ladi.",
        status: "published",
        priority: "high",
        tags: ["tizim", "profilaktika"],
        date: nowISODate(),
        read: false,
      },
      {
        id: uid(),
        title: "Yangi kurs moduli qo‘shildi",
        body: "Kurs materiallari bo‘limida hujjatlar va video darslar bo‘yicha yangi filtrlar ishlayapti.",
        status: "published",
        priority: "normal",
        tags: ["kurs", "yangilik"],
        date: nowISODate(),
        read: true,
      },
      {
        id: uid(),
        title: "Admin e’lonlari bo‘limi (draft)",
        body: "Bu e’lon hozircha draft holatda. Tayyor bo‘lgach Publish qilinadi.",
        status: "draft",
        priority: "low",
        tags: ["admin"],
        date: nowISODate(),
        read: false,
      },
    ];

    saveStorage();
  }

  // ====== FILTER/SORT ======
  function applyFilters() {
    const q = (el.search.value || "").trim().toLowerCase();
    const st = el.statusFilter.value;
    const pr = el.priorityFilter.value;
    const sort = el.sortBy.value;

    let out = [...items];

    // date range
    if (activeDateRange && (activeDateRange.from || activeDateRange.to)) {
      out = out.filter((x) => {
        const d = parseDateSafe(x.date);
        if (!d) return false;
        if (activeDateRange.from && d < activeDateRange.from) return false;
        if (activeDateRange.to) {
          // to inclusive
          const toEnd = new Date(activeDateRange.to);
          toEnd.setHours(23, 59, 59, 999);
          if (d > toEnd) return false;
        }
        return true;
      });
    }

    // status
    if (st !== "all") out = out.filter((x) => x.status === st);

    // priority
    if (pr !== "all") out = out.filter((x) => x.priority === pr);

    // search
    if (q) {
      out = out.filter((x) => {
        const hay = `${x.title} ${x.body} ${(x.tags || []).join(" ")}`.toLowerCase();
        return hay.includes(q);
      });
    }

    // sort
    out.sort((a, b) => {
      if (sort === "newest") return (parseDateSafe(b.date)?.getTime() || 0) - (parseDateSafe(a.date)?.getTime() || 0);
      if (sort === "oldest") return (parseDateSafe(a.date)?.getTime() || 0) - (parseDateSafe(b.date)?.getTime() || 0);
      if (sort === "priority") return priorityRank(b.priority) - priorityRank(a.priority);
      if (sort === "title") return a.title.localeCompare(b.title);
      return 0;
    });

    view = out;
    render();
  }

  // ====== RENDER ======
  function render() {
    // stats
    const total = items.length;
    const published = items.filter((x) => x.status === "published").length;
    const draft = items.filter((x) => x.status === "draft").length;
    const archived = items.filter((x) => x.status === "archived").length;
    const unread = items.filter((x) => !x.read).length;

    el.statTotal.textContent = total;
    el.statPublished.textContent = published;
    el.statDraft.textContent = draft;
    el.statArchived.textContent = archived;
    el.statUnread.textContent = unread;

    el.hint.textContent = `${view.length} ta e'lon (filtrlangan)`;

    el.tbody.innerHTML = view
      .map((x) => {
        const statusCls = x.status;
        const prCls = x.priority;
        return `
        <tr data-id="${escapeHtml(x.id)}">
          <td><input type="checkbox" class="rowCheck" data-id="${escapeHtml(x.id)}"/></td>

          <td>
            <div style="font-weight:900">${escapeHtml(x.title)}</div>
            <div style="opacity:.78; font-size:12px; margin-top:4px; line-height:1.35">
              ${escapeHtml(x.body).slice(0, 120)}${x.body.length > 120 ? "..." : ""}
            </div>
            <div style="opacity:.75; font-size:12px; margin-top:6px">
              ${(x.tags || []).map(t => `<span class="badge">${escapeHtml(t)}</span>`).join(" ")}
            </div>
          </td>

          <td>
            <span class="badge ${statusCls}">${statusLabel(x.status)}</span>
          </td>

          <td>
            <span class="badge ${prCls}">${escapeHtml(x.priority)}</span>
          </td>

          <td>${escapeHtml(formatDate(x.date))}</td>

          <td>
            <span class="read-dot ${x.read ? "" : "unread"}"></span>
          </td>

          <td>
            <div class="row-actions">
              <button class="icon-btn" data-act="read">${x.read ? "👁️" : "📩"} ${x.read ? "Ko‘rildi" : "O‘qildi"}</button>
              <button class="icon-btn" data-act="edit">✏️ Tahrir</button>
              <button class="icon-btn" data-act="archive">📦 Arxiv</button>
              <button class="icon-btn" data-act="delete">🗑️ O‘chirish</button>
            </div>
          </td>
        </tr>
      `;
      })
      .join("");

    // checkAll reset
    el.checkAll.checked = false;
  }

  // ====== MODAL ======
  function openModal(mode, item = null) {
    editingId = item ? item.id : null;
    el.modalTitle.textContent = mode === "edit" ? "E'lonni tahrirlash" : "Yangi e'lon";

    el.mTitle.value = item?.title || "";
    el.mStatus.value = item?.status || "draft";
    el.mPriority.value = item?.priority || "normal";
    el.mTags.value = (item?.tags || []).join(", ");
    el.mBody.value = item?.body || "";

    el.previewBox.classList.remove("show");
    el.previewBody.innerHTML = "";

    el.modalBackdrop.classList.add("show");
    el.modalBackdrop.setAttribute("aria-hidden", "false");
  }

  function closeModal() {
    el.modalBackdrop.classList.remove("show");
    el.modalBackdrop.setAttribute("aria-hidden", "true");
    editingId = null;
  }

  function buildFromModal(forceStatus = null) {
    const title = (el.mTitle.value || "").trim();
    const body = (el.mBody.value || "").trim();
    const status = forceStatus || el.mStatus.value;
    const priority = el.mPriority.value;
    const tags = (el.mTags.value || "")
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    if (!title || !body) {
      toast("Xatolik", "Sarlavha va matn majburiy.");
      return null;
    }

    return {
      title,
      body,
      status,
      priority,
      tags,
    };
  }

  // ====== BULK HELPERS ======
  function selectedIds() {
    return $$(".rowCheck")
      .filter((c) => c.checked)
      .map((c) => c.getAttribute("data-id"));
  }

  // ====== EXPORT DEMO ======
  function exportDemo(type) {
    if (!confirmAction("Tasdiqlash", `${type} eksport qilinsinmi? (demo)`)) return;

    toast("Eksport", `${type} eksport tayyorlanmoqda...`, "Demo rejim (backend ulanmaguncha)");
    setTimeout(() => toast("Tayyor", `${type} eksport yakunlandi.`, "Fayl yaratish backendda bo‘ladi"), 900);
  }

  // ====== EVENTS ======
  function bindEvents() {
    // filters
    ["input", "change"].forEach((evt) => {
      el.search.addEventListener(evt, applyFilters);
      el.statusFilter.addEventListener(evt, applyFilters);
      el.priorityFilter.addEventListener(evt, applyFilters);
      el.sortBy.addEventListener(evt, applyFilters);
    });

    // chips
    el.chipBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        el.chipBtns.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");

        const range = btn.getAttribute("data-range");
        if (range === "custom") {
          el.customRange.classList.add("show");
          activeDateRange = { from: null, to: null };
          toast("Filter", "Custom sana oralig‘ini tanlang.");
          return;
        }

        el.customRange.classList.remove("show");

        const now = new Date();
        const from = new Date(now);
        if (range === "7d") from.setDate(now.getDate() - 7);
        if (range === "30d") from.setDate(now.getDate() - 30);
        if (range === "365d") from.setDate(now.getDate() - 365);

        activeDateRange = { from, to: now };
        toast("Filter", `Sana filtri qo‘llandi: ${range}`);
        applyFilters();
      });
    });

    el.btnApplyDate.addEventListener("click", () => {
      const from = parseDateSafe(el.dateFrom.value);
      const to = parseDateSafe(el.dateTo.value);
      activeDateRange = { from, to };
      toast("Filter", "Custom sana filtri qo‘llandi.");
      applyFilters();
    });

    // header buttons
    el.btnNew.addEventListener("click", () => {
      if (!confirmAction("Tasdiqlash", "Yangi e'lon yaratishni boshlaymizmi?")) return;
      openModal("new");
      toast("Modal", "Yangi e'lon formasi ochildi.");
    });

    el.btnRefresh.addEventListener("click", () => {
      if (!confirmAction("Tasdiqlash", "Ro‘yxat yangilansinmi?")) return;
      toast("Yangilash", "Ma’lumotlar qayta yuklandi.");
      applyFilters();
    });

    el.btnMarkAllRead.addEventListener("click", () => {
      if (!confirmAction("Tasdiqlash", "Hammasini o‘qilgan qilishni xohlaysizmi?")) return;
      items = items.map((x) => ({ ...x, read: true }));
      saveStorage();
      toast("Bajarildi", "Barcha e’lonlar o‘qilgan qilindi.");
      applyFilters();
    });

    // export
    el.btnPDF.addEventListener("click", () => exportDemo("PDF"));
    el.btnXLS.addEventListener("click", () => exportDemo("XLS"));
    el.btnPrint.addEventListener("click", () => {
      if (!confirmAction("Tasdiqlash", "Chop etish oynasi ochilsinmi?")) return;
      toast("Chop", "Print oynasi ochildi.");
      window.print();
    });

    // table actions (delegation)
    el.tbody.addEventListener("click", (e) => {
      const btn = e.target.closest("button");
      if (!btn) return;

      const tr = e.target.closest("tr");
      const id = tr?.getAttribute("data-id");
      const act = btn.getAttribute("data-act");
      const item = items.find((x) => x.id === id);
      if (!item) return;

      if (act === "read") {
        if (!confirmAction("Tasdiqlash", "Bu e’lon o‘qildi deb belgilansinmi?")) return;
        item.read = true;
        saveStorage();
        toast("Bajarildi", "E’lon o‘qildi deb belgilandi.");
        applyFilters();
        return;
      }

      if (act === "edit") {
        if (!confirmAction("Tasdiqlash", "E’lon tahririga o‘tamizmi?")) return;
        openModal("edit", item);
        toast("Tahrir", "E’lon tahrir uchun ochildi.");
        return;
      }

      if (act === "archive") {
        if (!confirmAction("Tasdiqlash", "E’lon arxivga yuborilsinmi?")) return;
        item.status = "archived";
        saveStorage();
        toast("Arxiv", "E’lon arxivlandi.");
        applyFilters();
        return;
      }

      if (act === "delete") {
        if (!confirmAction("Tasdiqlash", "E’lon o‘chirilsinmi? Bu amal qaytarilmaydi.")) return;
        items = items.filter((x) => x.id !== id);
        saveStorage();
        toast("O‘chirildi", "E’lon o‘chirildi.");
        applyFilters();
        return;
      }
    });

    // check all
    el.checkAll.addEventListener("change", () => {
      const checked = el.checkAll.checked;
      $$(".rowCheck").forEach((c) => (c.checked = checked));
      toast("Tanlash", checked ? "Hammasi tanlandi." : "Tanlash bekor qilindi.");
    });

    // bulk actions
    el.btnBulkPublish.addEventListener("click", () => {
      const ids = selectedIds();
      if (!ids.length) return toast("Eslatma", "Avval e’lonlarni tanlang.");
      if (!confirmAction("Tasdiqlash", "Tanlangan e’lonlar Published qilinsinmi?")) return;

      items = items.map((x) => (ids.includes(x.id) ? { ...x, status: "published" } : x));
      saveStorage();
      toast("Bajarildi", `${ids.length} ta e’lon Published qilindi.`);
      applyFilters();
    });

    el.btnBulkArchive.addEventListener("click", () => {
      const ids = selectedIds();
      if (!ids.length) return toast("Eslatma", "Avval e’lonlarni tanlang.");
      if (!confirmAction("Tasdiqlash", "Tanlangan e’lonlar Arxiv qilinsinmi?")) return;

      items = items.map((x) => (ids.includes(x.id) ? { ...x, status: "archived" } : x));
      saveStorage();
      toast("Bajarildi", `${ids.length} ta e’lon Arxiv qilindi.`);
      applyFilters();
    });

    el.btnBulkDelete.addEventListener("click", () => {
      const ids = selectedIds();
      if (!ids.length) return toast("Eslatma", "Avval e’lonlarni tanlang.");
      if (!confirmAction("Tasdiqlash", "Tanlangan e’lonlar o‘chirilsinmi?")) return;

      items = items.filter((x) => !ids.includes(x.id));
      saveStorage();
      toast("Bajarildi", `${ids.length} ta e’lon o‘chirildi.`);
      applyFilters();
    });

    // modal close
    el.btnCloseModal.addEventListener("click", closeModal);
    el.modalBackdrop.addEventListener("click", (e) => {
      if (e.target === el.modalBackdrop) closeModal();
    });

    // preview
    el.btnPreview.addEventListener("click", () => {
      const data = buildFromModal();
      if (!data) return;

      el.previewBody.innerHTML = `
        <div style="font-size:18px;font-weight:900;margin-bottom:6px">${escapeHtml(data.title)}</div>
        <div style="opacity:.85;margin-bottom:10px">
          <span class="badge ${data.status}">${statusLabel(data.status)}</span>
          <span class="badge ${data.priority}">${escapeHtml(data.priority)}</span>
          <span class="badge">${escapeHtml(nowISODate())}</span>
        </div>
        <div style="line-height:1.5;opacity:.95">${escapeHtml(data.body).replaceAll("\n","<br>")}</div>
        <div style="margin-top:10px;opacity:.8">
          ${(data.tags || []).map(t => `<span class="badge">${escapeHtml(t)}</span>`).join(" ")}
        </div>
      `;
      el.previewBox.classList.add("show");
      toast("Preview", "Oldindan ko‘rish tayyor.");
    });

    // save draft
    el.btnSaveDraft.addEventListener("click", () => {
      if (!confirmAction("Tasdiqlash", "Draft saqlansinmi?")) return;
      const data = buildFromModal("draft");
      if (!data) return;

      if (editingId) {
        items = items.map((x) => (x.id === editingId ? { ...x, ...data } : x));
        toast("Saqlandi", "E’lon draft holatda yangilandi.");
      } else {
        items.unshift({
          id: uid(),
          ...data,
          date: nowISODate(),
          read: false,
        });
        toast("Saqlandi", "Yangi e’lon draft sifatida saqlandi.");
      }

      saveStorage();
      closeModal();
      applyFilters();
    });

    // publish
    el.btnPublish.addEventListener("click", () => {
      if (!confirmAction("Tasdiqlash", "E’lon Publish qilinsinmi?")) return;
      const data = buildFromModal("published");
      if (!data) return;

      if (editingId) {
        items = items.map((x) => (x.id === editingId ? { ...x, ...data } : x));
        toast("Publish", "E’lon yangilandi va Published qilindi.");
      } else {
        items.unshift({
          id: uid(),
          ...data,
          date: nowISODate(),
          read: false,
        });
        toast("Publish", "Yangi e’lon Published qilindi.");
      }

      saveStorage();
      closeModal();
      applyFilters();
    });
  }

  // ====== INIT ======
  function init() {
    // load
    const saved = loadStorage();
    items = Array.isArray(saved) ? saved : [];
    seedIfEmpty();

    // default date range off
    activeDateRange = null;

    bindEvents();
    applyFilters();

    toast("Tayyor", "Admin e’lonlari moduli ishga tushdi.");
  }

  // Expose init for SPA (agar script.js init chaqirsa)
  window.initAdminAnnouncements = init;

  // Agar bu HTML alohida ochilsa (SPA emas) — avtomatik ishga tushsin
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
