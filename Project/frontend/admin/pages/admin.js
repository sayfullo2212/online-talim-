/* =========================================================
   ADMIN — Tebis.Edu.uz (Demo CRUD)
   - LocalStorage
   - Search / Filter / Sort
   - Modal Add/Edit
   - Block/Unblock, Reset password (demo)
   - Export CSV (demo)
========================================================= */

(function () {
  "use strict";

  const KEY = "tebis_admins_v1";

  const $ = (s, r = document) => r.querySelector(s);

  const el = {
    tbody: $("#tbody"),
    hint: $("#listHint"),

    stTotal: $("#stTotal"),
    stActive: $("#stActive"),
    stBlocked: $("#stBlocked"),
    stWeek: $("#stWeek"),

    qSearch: $("#qSearch"),
    qRole: $("#qRole"),
    qStatus: $("#qStatus"),
    qSort: $("#qSort"),

    btnAdd: $("#btnAdd"),
    btnExport: $("#btnExport"),
    btnRefresh: $("#btnRefresh"),
    btnClear: $("#btnClear"),
    btnSeed: $("#btnSeed"),

    modal: $("#modal"),
    mTitle: $("#mTitle"),
    mClose: $("#mClose"),
    mCancel: $("#mCancel"),
    mSave: $("#mSave"),

    mName: $("#mName"),
    mLogin: $("#mLogin"),
    mEmail: $("#mEmail"),
    mRole: $("#mRole"),
    mStatus: $("#mStatus"),
    mLast: $("#mLast"),
    mNote: $("#mNote"),

    toast: $("#toast"),
  };

  let admins = [];
  let editingId = null;

  const uid = () => "a_" + Math.random().toString(16).slice(2) + Date.now().toString(16);

  function nowText() {
    const d = new Date();
    const dd = String(d.getDate()).padStart(2, "0");
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const yyyy = d.getFullYear();
    const hh = String(d.getHours()).padStart(2, "0");
    const mi = String(d.getMinutes()).padStart(2, "0");
    return `${dd}.${mm}.${yyyy} ${hh}:${mi}`;
  }

  function escapeHtml(str) {
    return String(str)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function toast(title, msg, meta = "") {
    const node = document.createElement("div");
    node.className = "toast";
    node.innerHTML = `
      <div class="t-title">${escapeHtml(title)}</div>
      <div class="t-msg">${escapeHtml(msg)}</div>
      ${meta ? `<div class="t-meta">${escapeHtml(meta)}</div>` : ""}
    `;
    el.toast.appendChild(node);
    setTimeout(() => {
      node.style.opacity = "0";
      node.style.transform = "translateY(6px)";
      node.style.transition = "0.25s";
      setTimeout(() => node.remove(), 250);
    }, 2600);
  }

  function save() {
    localStorage.setItem(KEY, JSON.stringify(admins));
  }

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      admins = raw ? JSON.parse(raw) : [];
    } catch {
      admins = [];
    }
  }

  function seed() {
    admins = [
      { id: uid(), name: "Oxunjon Orifov", login: "superadmin", email: "admin@tebis.edu.uz", role: "admin", status: "active", last: nowText(), note: "Asosiy admin", createdAt: Date.now() - 2 * 86400000 },
      { id: uid(), name: "Sardor Xolmatov", login: "moder_sardor", email: "sardor@tebis.edu.uz", role: "moderator", status: "active", last: nowText(), note: "Kurs nazorati", createdAt: Date.now() - 8 * 86400000 },
      { id: uid(), name: "Dilnoza Karimova", login: "viewer_dilnoza", email: "dilnoza@tebis.edu.uz", role: "viewer", status: "blocked", last: "12.12.2025 09:40", note: "Vaqtinchalik blok", createdAt: Date.now() - 15 * 86400000 },
    ];
    save();
    toast("Demo", "Demo adminlar yuklandi.");
    render();
  }

  function openModal(mode, item = null) {
    el.modal.classList.add("show");
    editingId = item?.id ?? null;
    el.mTitle.textContent = mode === "edit" ? "Admin tahrirlash" : "Admin qo‘shish";

    el.mName.value = item?.name ?? "";
    el.mLogin.value = item?.login ?? "";
    el.mEmail.value = item?.email ?? "";
    el.mRole.value = item?.role ?? "admin";
    el.mStatus.value = item?.status ?? "active";
    el.mLast.value = item?.last ?? nowText();
    el.mNote.value = item?.note ?? "";

    // editda login o‘zgarmasin (xohlasangiz olib tashlaysiz)
    el.mLogin.disabled = mode === "edit";
  }

  function closeModal() {
    el.modal.classList.remove("show");
    editingId = null;
  }

  function calcStats(list) {
    const total = list.length;
    const active = list.filter(x => x.status === "active").length;
    const blocked = list.filter(x => x.status === "blocked").length;
    const week = list.filter(x => (Date.now() - (x.createdAt || Date.now())) <= 7 * 86400000).length;

    el.stTotal.textContent = total;
    el.stActive.textContent = active;
    el.stBlocked.textContent = blocked;
    el.stWeek.textContent = week;
  }

  function rolePill(role) {
    const map = { admin: "role-admin", moderator: "role-moderator", viewer: "role-viewer" };
    return `<span class="pill ${map[role] || "role-viewer"}">${escapeHtml(role.toUpperCase())}</span>`;
  }

  function statusPill(st) {
    if (st === "active") return `<span class="pill st-active">● ACTIVE</span>`;
    return `<span class="pill st-blocked">● BLOCKED</span>`;
  }

  function initials(name) {
    return (name || "AD")
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map(w => w[0].toUpperCase())
      .join("");
  }

  function applyQuery() {
    const q = (el.qSearch.value || "").trim().toLowerCase();
    const role = el.qRole.value;
    const status = el.qStatus.value;
    const sort = el.qSort.value;

    let out = [...admins];

    if (q) {
      out = out.filter(x => {
        const hay = `${x.name} ${x.login} ${x.email} ${x.role} ${x.status}`.toLowerCase();
        return hay.includes(q);
      });
    }
    if (role !== "all") out = out.filter(x => x.role === role);
    if (status !== "all") out = out.filter(x => x.status === status);

    if (sort === "new") out.sort((a,b)=> (b.createdAt||0) - (a.createdAt||0));
    if (sort === "old") out.sort((a,b)=> (a.createdAt||0) - (b.createdAt||0));
    if (sort === "name") out.sort((a,b)=> (a.name||"").localeCompare(b.name||""));
    if (sort === "role") out.sort((a,b)=> (a.role||"").localeCompare(b.role||""));

    return out;
  }

  function render() {
    const list = applyQuery();
    calcStats(admins);
    el.hint.textContent = `${list.length} ta natija`;

    el.tbody.innerHTML = list.map((x, i) => `
      <tr>
        <td>${i + 1}</td>
        <td>
          <div class="userbox">
            <div class="u-ava">${escapeHtml(initials(x.name))}</div>
            <div>
              <div class="u-name">${escapeHtml(x.name)}</div>
              <div class="u-sub">${escapeHtml(x.login)} • ${escapeHtml(x.email)}</div>
            </div>
          </div>
        </td>
        <td>${rolePill(x.role)}</td>
        <td>${statusPill(x.status)}</td>
        <td>${escapeHtml(x.last || "—")}</td>
        <td>
          <div class="row-actions">
            <button class="small-btn" data-act="edit" data-id="${x.id}">✏️ Tahrirlash</button>
            <button class="small-btn" data-act="reset" data-id="${x.id}">🔑 Reset</button>
            ${
              x.status === "active"
                ? `<button class="small-btn danger" data-act="block" data-id="${x.id}">⛔ Block</button>`
                : `<button class="small-btn ok" data-act="unblock" data-id="${x.id}">✅ Unblock</button>`
            }
            <button class="small-btn danger" data-act="del" data-id="${x.id}">🗑️ O‘chirish</button>
          </div>
        </td>
      </tr>
    `).join("");
  }

  function exportCSV() {
    const list = applyQuery();
    const rows = [
      ["name","login","email","role","status","last","note"],
      ...list.map(x => [x.name, x.login, x.email, x.role, x.status, x.last, x.note || ""])
    ];

    const csv = rows.map(r => r.map(v => `"${String(v ?? "").replaceAll('"','""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = "admins.csv";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);

    toast("Export", "CSV yuklab olindi (demo).");
  }

  function upsertFromModal() {
    const name = el.mName.value.trim();
    const login = el.mLogin.value.trim();
    const email = el.mEmail.value.trim();
    const role = el.mRole.value;
    const status = el.mStatus.value;
    const last = el.mLast.value.trim() || nowText();
    const note = el.mNote.value.trim();

    if (!name || !login || !email) {
      toast("Xatolik", "F.I.Sh, Login va Email majburiy.");
      return;
    }

    // login unique
    if (!editingId && admins.some(a => a.login.toLowerCase() === login.toLowerCase())) {
      toast("Xatolik", "Bunday login bor. Boshqasini tanlang.");
      return;
    }

    if (editingId) {
      const idx = admins.findIndex(a => a.id === editingId);
      if (idx >= 0) {
        admins[idx] = { ...admins[idx], name, email, role, status, last, note };
        save();
        toast("Saqlandi", "Admin tahrirlandi.");
      }
    } else {
      admins.unshift({ id: uid(), name, login, email, role, status, last, note, createdAt: Date.now() });
      save();
      toast("Saqlandi", "Yangi admin qo‘shildi.");
    }

    closeModal();
    render();
  }

  function onRowAction(act, id) {
    const item = admins.find(x => x.id === id);
    if (!item) return;

    if (act === "edit") {
      openModal("edit", item);
      return;
    }

    if (act === "reset") {
      if (!confirm(`Parol reset qilinsinmi?\n\n${item.login}`)) return;
      toast("Reset", `Parol reset qilindi (demo): ${item.login}`);
      return;
    }

    if (act === "block") {
      if (!confirm(`Admin bloklansinmi?\n\n${item.login}`)) return;
      item.status = "blocked";
      save();
      toast("Bloklandi", `${item.login} bloklandi.`);
      render();
      return;
    }

    if (act === "unblock") {
      if (!confirm(`Admin unblock qilinsinmi?\n\n${item.login}`)) return;
      item.status = "active";
      save();
      toast("Aktiv", `${item.login} aktiv qilindi.`);
      render();
      return;
    }

    if (act === "del") {
      if (!confirm(`O‘chirilsinmi?\n\n${item.login}`)) return;
      admins = admins.filter(x => x.id !== id);
      save();
      toast("O‘chirildi", `${item.login} o‘chirildi.`);
      render();
    }
  }

  function bind() {
    el.qSearch.addEventListener("input", render);
    el.qRole.addEventListener("change", render);
    el.qStatus.addEventListener("change", render);
    el.qSort.addEventListener("change", render);

    el.btnAdd.addEventListener("click", () => openModal("add"));
    el.btnExport.addEventListener("click", exportCSV);
    el.btnRefresh.addEventListener("click", () => { toast("Yangilandi", "Ro‘yxat yangilandi."); render(); });

    el.btnClear.addEventListener("click", () => {
      el.qSearch.value = "";
      el.qRole.value = "all";
      el.qStatus.value = "all";
      el.qSort.value = "new";
      render();
    });

    el.btnSeed.addEventListener("click", () => {
      if (!confirm("Demo ma’lumot yuklansinmi? Avvalgi ma’lumot ustiga yoziladi.")) return;
      seed();
    });

    // table actions
    el.tbody.addEventListener("click", (e) => {
      const btn = e.target.closest("button[data-act]");
      if (!btn) return;
      onRowAction(btn.dataset.act, btn.dataset.id);
    });

    // modal
    el.mClose.addEventListener("click", closeModal);
    el.mCancel.addEventListener("click", closeModal);
    el.modal.addEventListener("click", (e) => { if (e.target === el.modal) closeModal(); });
    el.mSave.addEventListener("click", upsertFromModal);
  }

  function init() {
    load();
    if (!admins.length) {
      // minimal seed (bo‘sh bo‘lib qolmasin)
      admins = [
        { id: uid(), name: "Oxunjon Orifov", login: "admin", email: "admin@tebis.edu.uz", role: "admin", status: "active", last: nowText(), note: "", createdAt: Date.now() },
      ];
      save();
    }
    bind();
    render();
    toast("Tayyor", "Admin moduli ishga tushdi.");
  }

  // SPA init
  window.initAdmin = init;

  // standalone open
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
