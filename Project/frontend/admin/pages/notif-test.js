/* pages/notif-test-results.js
   Init: window.initNotifTestResults()
   Talab: har bir tugma => tasdiq + xabar (toast)
*/
(function () {
  const STATE = {
    data: [],
    filtered: [],
    page: 1,
    perPage: 8
  };

  function $(id) { return document.getElementById(id); }

  function toast(msg, type = "ok") {
    const box = $("ntrToast");
    if (!box) return;

    const el = document.createElement("div");
    el.className = `ntr-toast-item ${type}`;
    el.textContent = msg;

    box.appendChild(el);
    setTimeout(() => el.remove(), 2600);
  }

  function confirmDo(message) {
    return window.confirm(message);
  }

  function fmtDate(iso) {
    const d = new Date(iso);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${day}.${m}.${y}`;
  }

  function withinRange(dateISO, fromISO, toISO) {
    const t = new Date(dateISO).getTime();
    const f = fromISO ? new Date(fromISO).getTime() : null;
    const to = toISO ? new Date(toISO).getTime() : null;
    if (f && t < f) return false;
    if (to && t > (to + 24*60*60*1000 - 1)) return false;
    return true;
  }

  function seed() {
    // Demo ma’lumot (keyin backenddan keladi)
    // result: passed/failed, status: read/unread
    const now = Date.now();
    const items = [];
    const tests = ["HTML Test #1", "JS Quiz", "SQL Basic", "AI Intro", "Networking"];
    const students = ["Aziza Karimova", "Sardor Ubaydullayev", "Jasur Norov", "Madina Islomova", "Shoxrux Sobirov"];
    for (let i = 0; i < 22; i++) {
      const dt = new Date(now - (i * 86400000 * (i % 3 === 0 ? 2 : 1)));
      const score = Math.floor(40 + Math.random() * 61);
      const passed = score >= 60;
      items.push({
        id: `NTR-${String(i + 1).padStart(4, "0")}`,
        date: dt.toISOString().slice(0, 10),
        student: students[i % students.length],
        test: tests[i % tests.length],
        score,
        result: passed ? "passed" : "failed",
        status: i % 4 === 0 ? "unread" : "read"
      });
    }
    STATE.data = items;
    STATE.filtered = [...items];
  }

  function updateStats(list) {
    const total = list.length;
    const unread = list.filter(x => x.status === "unread").length;
    const passed = list.filter(x => x.result === "passed").length;
    const failed = list.filter(x => x.result === "failed").length;

    $("ntrStatTotal").textContent = total;
    $("ntrStatUnread").textContent = unread;
    $("ntrStatPassed").textContent = passed;
    $("ntrStatFailed").textContent = failed;
  }

  function getSelectedIds() {
    const tbody = $("ntrTbody");
    if (!tbody) return [];
    return Array.from(tbody.querySelectorAll("input[type=checkbox][data-id]:checked"))
      .map(ch => ch.getAttribute("data-id"));
  }

  function render() {
    const tbody = $("ntrTbody");
    if (!tbody) return;

    const totalPages = Math.max(1, Math.ceil(STATE.filtered.length / STATE.perPage));
    STATE.page = Math.min(STATE.page, totalPages);

    const start = (STATE.page - 1) * STATE.perPage;
    const pageItems = STATE.filtered.slice(start, start + STATE.perPage);

    tbody.innerHTML = pageItems.map((x, idx) => {
      const resultPill = x.result === "passed"
        ? `<span class="ntr-pill pass">O‘tdi</span>`
        : `<span class="ntr-pill fail">Yiqildi</span>`;

      const statusPill = x.status === "unread"
        ? `<span class="ntr-pill unread">Yangi</span>`
        : `<span class="ntr-pill read">O‘qilgan</span>`;

      return `
        <tr>
          <td><input type="checkbox" data-id="${x.id}"></td>
          <td class="ntr-muted">${fmtDate(x.date)}</td>
          <td><strong>${x.student}</strong></td>
          <td>${x.test}</td>
          <td><span class="ntr-pill">${x.score} / 100</span></td>
          <td>${resultPill}</td>
          <td>${statusPill}</td>
          <td>
            <div class="ntr-row-actions">
              <button class="ntr-btn ghost" data-act="toggle" data-id="${x.id}">✓ O‘qildi</button>
              <button class="ntr-btn danger" data-act="del" data-id="${x.id}">O‘chirish</button>
            </div>
          </td>
        </tr>
      `;
    }).join("");

    $("ntrPageInfo").textContent = `${STATE.page} / ${totalPages}`;

    // checkbox all reset
    const selAll = $("ntrSelectAll");
    if (selAll) selAll.checked = false;

    updateStats(STATE.filtered);
  }

  function applyFilters() {
    const q = ($("ntrSearch")?.value || "").trim().toLowerCase();
    const st = $("ntrStatus")?.value || "all";
    const res = $("ntrResult")?.value || "all";
    const df = $("ntrDateFrom")?.value || "";
    const dt = $("ntrDateTo")?.value || "";

    let list = [...STATE.data];

    if (q) {
      list = list.filter(x =>
        (x.student + " " + x.test + " " + x.id).toLowerCase().includes(q)
      );
    }
    if (st !== "all") list = list.filter(x => x.status === st);
    if (res !== "all") list = list.filter(x => x.result === res);

    list = list.filter(x => withinRange(x.date, df, dt));

    STATE.filtered = list;
    STATE.page = 1;
    render();
    toast("Filtr qo‘llandi", "ok");
  }

  function setQuickRange(mode) {
    const now = new Date();
    const toISO = now.toISOString().slice(0,10);

    function daysBack(n){
      const d = new Date();
      d.setDate(d.getDate() - n);
      return d.toISOString().slice(0,10);
    }

    if (mode === "7d") $("ntrDateFrom").value = daysBack(7);
    if (mode === "30d") $("ntrDateFrom").value = daysBack(30);
    if (mode === "365d") $("ntrDateFrom").value = daysBack(365);
    if (mode !== "custom") $("ntrDateTo").value = toISO;

    toast("Sana oralig‘i tanlandi", "ok");
  }

  function exportStub(type) {
    if (!confirmDo(`${type} eksport qilinsinmi?`)) {
      toast("Bekor qilindi", "warn");
      return;
    }
    // Keyin backend/API yoki real export qo‘shiladi
    toast(`${type} eksport tayyorlandi (demo)`, "ok");
  }

  function printStub() {
    if (!confirmDo("Chop etishga chiqarilsinmi?")) {
      toast("Bekor qilindi", "warn");
      return;
    }
    window.print();
    toast("Chop etish oynasi ochildi", "ok");
  }

  function markAllRead() {
    if (!confirmDo("Hammasini o‘qilgan qilib belgilaysizmi?")) {
      toast("Bekor qilindi", "warn");
      return;
    }
    STATE.data = STATE.data.map(x => ({...x, status: "read"}));
    applyFilters();
    toast("Hammasi o‘qilgan qilindi", "ok");
  }

  function clearRead() {
    if (!confirmDo("Barcha o‘qilgan bildirishnomalar o‘chirilsinmi?")) {
      toast("Bekor qilindi", "warn");
      return;
    }
    const before = STATE.data.length;
    STATE.data = STATE.data.filter(x => x.status !== "read");
    const removed = before - STATE.data.length;
    applyFilters();
    toast(`O‘qilganlar tozalandi: ${removed} ta`, "ok");
  }

  function bulkRead() {
    const ids = getSelectedIds();
    if (!ids.length) return toast("Hech narsa tanlanmagan", "warn");

    if (!confirmDo(`Tanlangan ${ids.length} ta xabar o‘qilgan qilinsinmi?`)) {
      toast("Bekor qilindi", "warn");
      return;
    }

    STATE.data = STATE.data.map(x => ids.includes(x.id) ? ({...x, status:"read"}) : x);
    applyFilters();
    toast("Tanlanganlar o‘qilgan qilindi", "ok");
  }

  function bulkDelete() {
    const ids = getSelectedIds();
    if (!ids.length) return toast("Hech narsa tanlanmagan", "warn");

    if (!confirmDo(`Tanlangan ${ids.length} ta xabar o‘chirilsinmi?`)) {
      toast("Bekor qilindi", "warn");
      return;
    }

    STATE.data = STATE.data.filter(x => !ids.includes(x.id));
    applyFilters();
    toast("Tanlanganlar o‘chirildi", "ok");
  }

  function bindEvents() {
    $("ntrBtnApply")?.addEventListener("click", applyFilters);
    $("ntrBtnRefresh")?.addEventListener("click", () => {
      if (!confirmDo("Ma’lumotlar yangilansinmi?")) return toast("Bekor qilindi", "warn");
      applyFilters();
      toast("Yangilandi", "ok");
    });

    $("ntrBtnMarkAll")?.addEventListener("click", markAllRead);
    $("ntrBtnClearRead")?.addEventListener("click", clearRead);

    $("ntrBtnPDF")?.addEventListener("click", () => exportStub("PDF"));
    $("ntrBtnXLS")?.addEventListener("click", () => exportStub("XLS"));
    $("ntrBtnPrint")?.addEventListener("click", printStub);

    $("ntrQuickDate")?.addEventListener("change", (e) => {
      setQuickRange(e.target.value);
    });

    $("ntrPrev")?.addEventListener("click", () => {
      STATE.page = Math.max(1, STATE.page - 1);
      render();
    });
    $("ntrNext")?.addEventListener("click", () => {
      const totalPages = Math.max(1, Math.ceil(STATE.filtered.length / STATE.perPage));
      STATE.page = Math.min(totalPages, STATE.page + 1);
      render();
    });

    $("ntrSelectAll")?.addEventListener("change", (e) => {
      const tbody = $("ntrTbody");
      if (!tbody) return;
      tbody.querySelectorAll("input[type=checkbox][data-id]").forEach(ch => {
        ch.checked = e.target.checked;
      });
      toast(e.target.checked ? "Hammasi tanlandi" : "Tanlash bekor qilindi", "ok");
    });

    $("ntrBtnBulkRead")?.addEventListener("click", bulkRead);
    $("ntrBtnBulkDelete")?.addEventListener("click", bulkDelete);

    // row actions (delegate)
    $("ntrTbody")?.addEventListener("click", (e) => {
      const btn = e.target.closest("button[data-act]");
      if (!btn) return;

      const act = btn.getAttribute("data-act");
      const id = btn.getAttribute("data-id");

      if (act === "toggle") {
        if (!confirmDo("Ushbu bildirishnoma o‘qilgan qilinsinmi?")) return toast("Bekor qilindi", "warn");
        STATE.data = STATE.data.map(x => x.id === id ? ({...x, status:"read"}) : x);
        applyFilters();
        toast("O‘qilgan qilindi", "ok");
      }

      if (act === "del") {
        if (!confirmDo("Ushbu bildirishnoma o‘chirilsinmi?")) return toast("Bekor qilindi", "warn");
        STATE.data = STATE.data.filter(x => x.id !== id);
        applyFilters();
        toast("O‘chirildi", "ok");
      }
    });

    // live search (yengil)
    $("ntrSearch")?.addEventListener("input", () => {
      // juda tez-tez spam bo‘lmasin
      clearTimeout(window.__ntrT);
      window.__ntrT = setTimeout(applyFilters, 250);
    });
  }

  function initDefaults() {
    // default: oxirgi 30 kun
    const now = new Date();
    const toISO = now.toISOString().slice(0,10);
    const from = new Date();
    from.setDate(from.getDate() - 30);
    const fromISO = from.toISOString().slice(0,10);

    $("ntrDateFrom").value = fromISO;
    $("ntrDateTo").value = toISO;
    $("ntrQuickDate").value = "30d";
  }

  // PUBLIC INIT
  window.initNotifTestResults = function () {
    seed();
    initDefaults();
    bindEvents();
    applyFilters();
    toast("Test natijalari bildirishnomalari yuklandi", "ok");
  };
})();
