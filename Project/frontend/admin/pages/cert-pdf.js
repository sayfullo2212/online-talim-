/* =========================================================
  PDF YUKLAB OLISH — JS (Professional SPA Page)
  File: pages/pdf-download.js
  Talab: har bir tugma ishlashi + confirm + toast
========================================================= */

(function () {
  const STORE_KEY = "tebis_pdf_library_v1";

  // SPA init funksiyasi (script.js initMap ichidan chaqiriladi)
  window.initPdfDownload = function initPdfDownload() {
    const root = document.getElementById("pdfPage");
    if (!root) return;

    // Elements
    const tbody = root.querySelector("#pdfTbody");
    const checkAll = root.querySelector("#checkAll");

    const qSearch = root.querySelector("#qSearch");
    const filterType = root.querySelector("#filterType");
    const filterRange = root.querySelector("#filterRange");
    const customRange = root.querySelector("#customRange");
    const dateFrom = root.querySelector("#dateFrom");
    const dateTo = root.querySelector("#dateTo");
    const btnApplyRange = root.querySelector("#btnApplyRange");

    const sortBy = root.querySelector("#sortBy");
    const pageSizeEl = root.querySelector("#pageSize");

    const stTotal = root.querySelector("#stTotal");
    const stCert = root.querySelector("#stCert");
    const stDoc = root.querySelector("#stDoc");
    const stSize = root.querySelector("#stSize");

    const pagerInfo = root.querySelector("#pagerInfo");
    const rowsInfo = root.querySelector("#rowsInfo");
    const btnPrev = root.querySelector("#btnPrev");
    const btnNext = root.querySelector("#btnNext");

    const btnUploadOpen = root.querySelector("#btnUploadOpen");
    const btnRefresh = root.querySelector("#btnRefresh");
    const btnExportCsv = root.querySelector("#btnExportCsv");
    const btnBulkDelete = root.querySelector("#btnBulkDelete");

    const uploadModal = root.querySelector("#uploadModal");
    const upName = root.querySelector("#upName");
    const upType = root.querySelector("#upType");
    const upStudent = root.querySelector("#upStudent");
    const upCourse = root.querySelector("#upCourse");
    const upFile = root.querySelector("#upFile");
    const upStatus = root.querySelector("#upStatus");
    const btnUploadSave = root.querySelector("#btnUploadSave");

    const previewDrawer = root.querySelector("#previewDrawer");
    const pvTitle = root.querySelector("#pvTitle");
    const pvSub = root.querySelector("#pvSub");
    const pvMeta = root.querySelector("#pvMeta");
    const btnPvDownload = root.querySelector("#btnPvDownload");
    const btnPvDelete = root.querySelector("#btnPvDelete");

    // State
    let data = loadStore();
    if (data.length === 0) {
      data = seedDemo();
      saveStore(data);
    }

    let state = {
      q: "",
      type: "all",
      range: "all",
      from: null,
      to: null,
      sort: "createdAt_desc",
      page: 1,
      pageSize: Number(pageSizeEl.value),
      selected: new Set(),
      previewId: null,
    };

    // Bind UI
    qSearch.addEventListener("input", () => {
      state.q = qSearch.value.trim();
      state.page = 1;
      render();
    });

    filterType.addEventListener("change", () => {
      state.type = filterType.value;
      state.page = 1;
      render();
      toast("Filter", "Turi bo‘yicha filter qo‘llandi", "ok");
    });

    filterRange.addEventListener("change", () => {
      state.range = filterRange.value;

      if (state.range === "custom") {
        customRange.hidden = false;
        toast("Sana", "Maxsus sana oralig‘ini tanlang", "ok");
      } else {
        customRange.hidden = true;
        state.from = null;
        state.to = null;
        state.page = 1;
        render();
        toast("Sana", "Vaqt bo‘yicha filter qo‘llandi", "ok");
      }
    });

    btnApplyRange.addEventListener("click", () => {
      if (!dateFrom.value || !dateTo.value) {
        toast("Xato", "Boshlanish va tugash sanasini kiriting", "err");
        return;
      }
      if (dateFrom.value > dateTo.value) {
        toast("Xato", "Boshlanish sanasi tugash sanasidan katta bo‘lishi mumkin emas", "err");
        return;
      }
      state.from = dateFrom.value;
      state.to = dateTo.value;
      state.page = 1;
      render();
      toast("Sana", "Maxsus sana filteri qo‘llandi", "ok");
    });

    sortBy.addEventListener("change", () => {
      state.sort = sortBy.value;
      state.page = 1;
      render();
      toast("Saralash", "Sortirovka qo‘llandi", "ok");
    });

    pageSizeEl.addEventListener("change", () => {
      state.pageSize = Number(pageSizeEl.value);
      state.page = 1;
      render();
      toast("Sahifa", `Har sahifada ${state.pageSize} ta`, "ok");
    });

    btnPrev.addEventListener("click", () => {
      if (state.page > 1) {
        state.page--;
        render();
      }
    });

    btnNext.addEventListener("click", () => {
      const { pages } = getView();
      if (state.page < pages) {
        state.page++;
        render();
      }
    });

    checkAll.addEventListener("change", () => {
      const { rows } = getView();
      if (checkAll.checked) {
        rows.forEach((r) => state.selected.add(r.id));
        toast("Tanlash", "Joriy sahifadagi hammasi tanlandi", "ok");
      } else {
        rows.forEach((r) => state.selected.delete(r.id));
        toast("Tanlash", "Tanlov bekor qilindi", "ok");
      }
      render();
    });

    btnRefresh.addEventListener("click", () => {
      state.selected.clear();
      toast("Yangilash", "Ma’lumotlar yangilandi", "ok");
      render();
    });

    btnExportCsv.addEventListener("click", () => {
      const { filtered } = getView(true);
      if (filtered.length === 0) {
        toast("CSV", "Eksport qilish uchun ma’lumot topilmadi", "err");
        return;
      }
      if (!confirm(`CSV ga eksport qilinsinmi?\nYozuvlar soni: ${filtered.length}`)) return;

      const csv = toCsv(filtered);
      downloadTextFile("pdf-library.csv", csv, "text/csv;charset=utf-8;");
      toast("CSV", "CSV fayl tayyorlandi", "ok");
    });

    btnBulkDelete.addEventListener("click", () => {
      if (state.selected.size === 0) {
        toast("O‘chirish", "Hech narsa tanlanmagan", "err");
        return;
      }
      if (!confirm(`Tanlangan ${state.selected.size} ta fayl o‘chirilsinmi?`)) return;

      const before = data.length;
      data = data.filter((x) => !state.selected.has(x.id));
      saveStore(data);
      state.selected.clear();
      toast("O‘chirildi", `${before - data.length} ta fayl o‘chirildi`, "ok");
      render();
    });

    // Modal open/close
    btnUploadOpen.addEventListener("click", () => {
      openModal();
    });

    uploadModal.addEventListener("click", (e) => {
      const t = e.target;
      if (t && t.dataset && t.dataset.close) closeModal();
    });

    root.querySelectorAll("[data-close='1']").forEach((el) => {
      el.addEventListener("click", closeModal);
    });

    btnUploadSave.addEventListener("click", () => {
      const name = upName.value.trim();
      const type = upType.value;
      const student = upStudent.value.trim();
      const course = upCourse.value.trim();
      const status = upStatus.value;

      if (!name) return toast("Xato", "PDF nomini kiriting", "err");
      if (!student) return toast("Xato", "Talaba ismini kiriting", "err");
      if (!course) return toast("Xato", "Kurs nomini kiriting", "err");
      if (!upFile.files || !upFile.files[0]) return toast("Xato", "PDF faylni tanlang", "err");

      if (!confirm("PDF saqlansinmi? (Demo: localStorage)")) return;

      const file = upFile.files[0];
      const newItem = {
        id: uid(),
        name,
        type,
        student,
        course,
        size: file.size,
        createdAt: new Date().toISOString(),
        status,
        // demo: url yo'q (backend ulanganida url beriladi)
        url: null,
      };

      data.unshift(newItem);
      saveStore(data);
      closeModal();
      toast("Saqlandi", "PDF yozuv qo‘shildi (demo)", "ok");
      render();
    });

    // Drawer close
    previewDrawer.addEventListener("click", (e) => {
      const t = e.target;
      if (t && t.dataset && t.dataset.dclose) closeDrawer();
    });

    btnPvDownload.addEventListener("click", () => {
      const item = data.find((x) => x.id === state.previewId);
      if (!item) return;

      if (!confirm(`Yuklab olinsinmi?\n${item.name}`)) return;

      // demo download
      downloadTextFile(
        `${safeFile(item.name)}.txt`,
        `DEMO FILE\n\nPDF: ${item.name}\nTalaba: ${item.student}\nKurs: ${item.course}\nSana: ${fmtDate(item.createdAt)}\n\n(Backend ulanganida real PDF yuklanadi)`,
        "text/plain;charset=utf-8;"
      );
      toast("Yuklab olindi", "Demo fayl yuklandi (PDF o‘rniga)", "ok");
    });

    btnPvDelete.addEventListener("click", () => {
      const item = data.find((x) => x.id === state.previewId);
      if (!item) return;
      if (!confirm(`O‘chirilsinmi?\n${item.name}`)) return;

      data = data.filter((x) => x.id !== item.id);
      saveStore(data);
      toast("O‘chirildi", "PDF yozuv o‘chirildi", "ok");
      closeDrawer();
      render();
    });

    // Render first
    render();

    /* ----------------- RENDER ----------------- */
    function render() {
      const view = getView();
      const { rows, page, pages, totalFiltered } = view;

      // stats
      const stats = calcStats(view.filteredAll);
      stTotal.textContent = stats.total;
      stCert.textContent = stats.cert;
      stDoc.textContent = stats.doc;
      stSize.textContent = stats.sizeText;

      // pager
      pagerInfo.textContent = `${page} / ${pages}`;
      rowsInfo.textContent = `${totalFiltered} ta`;

      // check all toggle
      const allOnPageSelected = rows.length > 0 && rows.every((r) => state.selected.has(r.id));
      checkAll.checked = allOnPageSelected;

      // table body
      tbody.innerHTML = rows
        .map((r, idx) => {
          const n = (page - 1) * state.pageSize + (idx + 1);
          const checked = state.selected.has(r.id) ? "checked" : "";
          return `
            <tr data-id="${r.id}">
              <td class="col-check">
                <input class="row-check" type="checkbox" ${checked} aria-label="Tanlash" />
              </td>
              <td>${n}</td>
              <td>
                <div class="tname">
                  <b>${escapeHtml(r.name)}</b>
                  <div class="muted">${escapeHtml(r.student)} • ${escapeHtml(r.course)}</div>
                </div>
              </td>
              <td>${typeLabel(r.type)}</td>
              <td>${escapeHtml(r.student)}<br/><span class="muted">${escapeHtml(r.course)}</span></td>
              <td>${fmtSize(r.size)}</td>
              <td>${fmtDate(r.createdAt)}</td>
              <td>${statusPill(r.status)}</td>
              <td class="col-actions">
                <div class="row-actions">
                  <button class="a-btn" data-act="preview">👁️ Ko‘rish</button>
                  <button class="a-btn" data-act="download">⬇️ Yuklab olish</button>
                  <button class="a-btn danger" data-act="delete">🗑️ O‘chirish</button>
                </div>
              </td>
            </tr>
          `;
        })
        .join("");

      // row events
      tbody.querySelectorAll("tr").forEach((tr) => {
        const id = tr.getAttribute("data-id");

        const chk = tr.querySelector(".row-check");
        chk.addEventListener("change", () => {
          if (chk.checked) state.selected.add(id);
          else state.selected.delete(id);
          render();
        });

        tr.querySelectorAll("[data-act]").forEach((btn) => {
          btn.addEventListener("click", () => {
            const act = btn.getAttribute("data-act");
            if (act === "preview") openDrawer(id);
            if (act === "download") rowDownload(id);
            if (act === "delete") rowDelete(id);
          });
        });
      });
    }

    function rowDownload(id) {
      const item = data.find((x) => x.id === id);
      if (!item) return;

      if (!confirm(`Yuklab olinsinmi?\n${item.name}`)) return;

      downloadTextFile(
        `${safeFile(item.name)}.txt`,
        `DEMO FILE\n\nPDF: ${item.name}\nTalaba: ${item.student}\nKurs: ${item.course}\nSana: ${fmtDate(item.createdAt)}\n\n(Backend ulanganida real PDF yuklanadi)`,
        "text/plain;charset=utf-8;"
      );
      toast("Yuklab olindi", "Demo fayl yuklandi (PDF o‘rniga)", "ok");
    }

    function rowDelete(id) {
      const item = data.find((x) => x.id === id);
      if (!item) return;

      if (!confirm(`O‘chirilsinmi?\n${item.name}`)) return;

      data = data.filter((x) => x.id !== id);
      saveStore(data);
      state.selected.delete(id);
      toast("O‘chirildi", "PDF yozuv o‘chirildi", "ok");
      render();
    }

    /* ----------------- VIEW LOGIC ----------------- */
    function getView(allNoPaginate = false) {
      // Filter
      let filtered = [...data];

      // search
      if (state.q) {
        const q = state.q.toLowerCase();
        filtered = filtered.filter((x) =>
          `${x.name} ${x.student} ${x.course} ${x.type} ${x.status}`.toLowerCase().includes(q)
        );
      }

      // type
      if (state.type !== "all") {
        filtered = filtered.filter((x) => x.type === state.type);
      }

      // range
      filtered = applyRange(filtered);

      // sort
      filtered = applySort(filtered);

      // store full filtered for stats
      const filteredAll = filtered;

      // paginate
      const pages = Math.max(1, Math.ceil(filtered.length / state.pageSize));
      const page = Math.min(state.page, pages);
      state.page = page;

      let rows = filtered;
      if (!allNoPaginate) {
        const start = (page - 1) * state.pageSize;
        rows = filtered.slice(start, start + state.pageSize);
      }

      return {
        rows,
        page,
        pages,
        totalFiltered: filteredAll.length,
        filteredAll,
        filtered,
      };
    }

    function applyRange(list) {
      if (state.range === "all") return list;

      const now = new Date();
      const fromDate = new Date();

      if (state.range === "7d") fromDate.setDate(now.getDate() - 7);
      if (state.range === "30d") fromDate.setDate(now.getDate() - 30);
      if (state.range === "365d") fromDate.setDate(now.getDate() - 365);

      if (state.range === "custom" && state.from && state.to) {
        const f = new Date(state.from + "T00:00:00");
        const t = new Date(state.to + "T23:59:59");
        return list.filter((x) => {
          const d = new Date(x.createdAt);
          return d >= f && d <= t;
        });
      }

      return list.filter((x) => new Date(x.createdAt) >= fromDate);
    }

    function applySort(list) {
      const [key, dir] = state.sort.split("_");
      const mul = dir === "asc" ? 1 : -1;

      const sorted = [...list].sort((a, b) => {
        if (key === "createdAt") return (new Date(a.createdAt) - new Date(b.createdAt)) * mul;
        if (key === "name") return a.name.localeCompare(b.name) * mul;
        if (key === "size") return (a.size - b.size) * mul;
        return 0;
      });

      return sorted;
    }

    function calcStats(list) {
      const total = list.length;
      const cert = list.filter((x) => x.type === "certificate").length;
      const doc = list.filter((x) => x.type === "document").length;
      const size = list.reduce((s, x) => s + (x.size || 0), 0);
      return {
        total,
        cert,
        doc,
        sizeText: `${(size / (1024 * 1024)).toFixed(2)} MB`,
      };
    }

    /* ----------------- MODAL / DRAWER ----------------- */
    function openModal() {
      upName.value = "";
      upStudent.value = "";
      upCourse.value = "";
      upFile.value = "";
      upType.value = "certificate";
      upStatus.value = "active";

      uploadModal.setAttribute("aria-hidden", "false");
      toast("Modal", "PDF yuklash oynasi ochildi", "ok");
    }

    function closeModal() {
      uploadModal.setAttribute("aria-hidden", "true");
    }

    function openDrawer(id) {
      const item = data.find((x) => x.id === id);
      if (!item) return;

      state.previewId = id;
      pvTitle.textContent = item.name;
      pvSub.textContent = `${typeLabel(item.type)} • ${fmtDate(item.createdAt)}`;
      pvMeta.innerHTML = `
        <div><b>Talaba:</b> ${escapeHtml(item.student)}</div>
        <div><b>Kurs:</b> ${escapeHtml(item.course)}</div>
        <div><b>Status:</b> ${escapeHtml(item.status)}</div>
        <div><b>Hajm:</b> ${fmtSize(item.size)}</div>
      `;

      previewDrawer.setAttribute("aria-hidden", "false");
      toast("Preview", "Ko‘rish paneli ochildi", "ok");
    }

    function closeDrawer() {
      previewDrawer.setAttribute("aria-hidden", "true");
      state.previewId = null;
    }

    /* ----------------- STORE ----------------- */
    function loadStore() {
      try {
        const raw = localStorage.getItem(STORE_KEY);
        return raw ? JSON.parse(raw) : [];
      } catch {
        return [];
      }
    }

    function saveStore(arr) {
      localStorage.setItem(STORE_KEY, JSON.stringify(arr));
    }

    function seedDemo() {
      const now = Date.now();
      const mk = (i, type) => ({
        id: uid(),
        name: type === "certificate" ? `Sertifikat - ${i}` : type === "document" ? `Hujjat - ${i}` : `PDF - ${i}`,
        type,
        student: ["Aliyev Aziz", "Karimova Malika", "Rasulov Jahongir", "Nurmurodov Shohruh"][i % 4],
        course: ["Frontend", "Backend", "AI", "Database"][i % 4],
        size: 120000 + i * 54000,
        createdAt: new Date(now - i * 86400000).toISOString(),
        status: (i % 7 === 0) ? "archived" : (i % 5 === 0) ? "draft" : "active",
        url: null,
      });

      return [
        mk(1, "certificate"),
        mk(2, "certificate"),
        mk(3, "document"),
        mk(4, "document"),
        mk(5, "other"),
        mk(6, "certificate"),
        mk(7, "other"),
        mk(8, "certificate"),
        mk(9, "document"),
        mk(10, "certificate"),
        mk(11, "document"),
        mk(12, "other"),
        mk(13, "certificate"),
      ];
    }

    /* ----------------- HELPERS ----------------- */
    function toast(title, msg, type) {
      const t = root.querySelector("#toast");
      t.className = "toast show " + (type === "err" ? "err" : "ok");
      t.innerHTML = `<b>${escapeHtml(title)}</b>${escapeHtml(msg)}`;
      setTimeout(() => t.classList.remove("show"), 2400);
    }

    function uid() {
      return "pdf_" + Math.random().toString(16).slice(2) + Date.now().toString(16);
    }

    function fmtDate(iso) {
      try {
        const d = new Date(iso);
        const dd = String(d.getDate()).padStart(2, "0");
        const mm = String(d.getMonth() + 1).padStart(2, "0");
        const yy = d.getFullYear();
        const hh = String(d.getHours()).padStart(2, "0");
        const mi = String(d.getMinutes()).padStart(2, "0");
        return `${dd}.${mm}.${yy} ${hh}:${mi}`;
      } catch {
        return iso;
      }
    }

    function fmtSize(bytes) {
      if (!bytes) return "0 KB";
      const kb = bytes / 1024;
      if (kb < 1024) return `${kb.toFixed(0)} KB`;
      return `${(kb / 1024).toFixed(2)} MB`;
    }

    function typeLabel(type) {
      if (type === "certificate") return "Sertifikat PDF";
      if (type === "document") return "Hujjat PDF";
      return "Boshqa PDF";
    }

    function statusPill(status) {
      const s = status || "active";
      return `<span class="pill ${s}"><span class="dot"></span>${escapeHtml(s)}</span>`;
    }

    function escapeHtml(str) {
      return String(str ?? "")
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
    }

    function safeFile(name) {
      return String(name || "file").replace(/[\\/:*?"<>|]+/g, "_").trim().slice(0, 80);
    }

    function toCsv(rows) {
      const head = ["name", "type", "student", "course", "size", "createdAt", "status"];
      const lines = [head.join(",")];

      rows.forEach((r) => {
        const vals = [
          r.name,
          r.type,
          r.student,
          r.course,
          r.size,
          r.createdAt,
          r.status
        ].map((v) => `"${String(v ?? "").replaceAll('"', '""')}"`);
        lines.push(vals.join(","));
      });

      return lines.join("\n");
    }

    function downloadTextFile(filename, content, mime) {
      const blob = new Blob([content], { type: mime });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    }
  };
})();
