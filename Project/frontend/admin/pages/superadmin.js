/* =========================================================
   SUPERADMIN — Tebis.Edu.uz (Demo)
   - LocalStorage
   - Confirm + Toast
   - Audit log + filter
   - Security toggles
========================================================= */

(function () {
  "use strict";

  const STORAGE_KEY = "tebis_superadmin_state_v1";
  const LOG_KEY = "tebis_superadmin_logs_v1";

  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => Array.from(root.querySelectorAll(s));

  const el = {
    avatar: $("#saAvatar"),
    name: $("#saName"),
    login: $("#saLogin"),
    email: $("#saEmail"),
    lastLogin: $("#saLastLogin"),
    sessions: $("#saSessions"),

    riskPill: $("#saRiskPill"),
    v2fa: $("#sa2fa"),
    vIp: $("#saIpLock"),
    vAudit: $("#saAudit"),
    vMaint: $("#saMaint"),

    cpuBar: $("#saCpuBar"),
    ramBar: $("#saRamBar"),
    diskBar: $("#saDiskBar"),
    cpuTxt: $("#saCpuTxt"),
    ramTxt: $("#saRamTxt"),
    diskTxt: $("#saDiskTxt"),

    btnNewAdmin: $("#saBtnNewAdmin"),
    btnRefresh: $("#saBtnRefresh"),
    btnLockdown: $("#saBtnLockdown"),

    btnEditProfile: $("#saBtnEditProfile"),
    btnRotateKeys: $("#saBtnRotateKeys"),
    btnEndSessions: $("#saBtnEndSessions"),

    toggle2fa: $("#saToggle2fa"),
    toggleIp: $("#saToggleIp"),
    toggleAudit: $("#saToggleAudit"),
    toggleMaint: $("#saToggleMaint"),

    btnBackup: $("#saBtnBackup"),
    btnExport: $("#saBtnExport"),
    btnPolicy: $("#saBtnPolicy"),

    btnPing: $("#saBtnPing"),
    btnClearCache: $("#saBtnClearCache"),
    btnRestartUi: $("#saBtnRestartUi"),

    search: $("#saSearch"),
    level: $("#saLevel"),
    tbody: $("#saTbody"),
    btnAddLog: $("#saBtnAddLog"),
    btnClearLog: $("#saBtnClearLog"),

    modal: $("#saModal"),
    modalTitle: $("#saModalTitle"),
    modalClose: $("#saModalClose"),
    modalCancel: $("#saModalCancel"),
    modalSave: $("#saModalSave"),

    mFullname: $("#mFullname"),
    mLogin: $("#mLogin"),
    mEmail: $("#mEmail"),
    mRole: $("#mRole"),
    mNote: $("#mNote"),

    toast: $("#saToast"),
  };

  let state = null;
  let logs = [];
  let healthTimer = null;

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

  function confirmAction(title, msg) {
    return window.confirm(`${title}\n\n${msg}`);
  }

  function nowText() {
    const d = new Date();
    const dd = String(d.getDate()).padStart(2, "0");
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const yyyy = d.getFullYear();
    const hh = String(d.getHours()).padStart(2, "0");
    const mi = String(d.getMinutes()).padStart(2, "0");
    return `${dd}.${mm}.${yyyy} ${hh}:${mi}`;
  }

  function randomIp() {
    return `${10 + Math.floor(Math.random() * 200)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`;
  }

  function saveState() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }
  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function saveLogs() {
    localStorage.setItem(LOG_KEY, JSON.stringify(logs));
  }
  function loadLogs() {
    try {
      const raw = localStorage.getItem(LOG_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  function seed() {
    if (!state) {
      state = {
        name: "Oxunjon Orifov",
        login: "superadmin",
        email: "admin@tebis.edu.uz",
        sessions: 3,
        lastLogin: nowText(),
        security: {
          twoFA: false,
          ipLock: false,
          audit: true,
          maintenance: false,
        },
      };
      saveState();
    }

    if (!logs.length) {
      logs = [
        { t: nowText(), lvl: "info", user: "system", act: "Superadmin panel ochildi", ip: randomIp() },
        { t: nowText(), lvl: "warn", user: "admin", act: "2FA yoqilmagan (tavsiya)", ip: randomIp() },
        { t: nowText(), lvl: "info", user: "system", act: "Audit log ON", ip: randomIp() },
      ];
      saveLogs();
    }
  }

  function calcRisk() {
    const s = state.security;
    let score = 0;
    if (!s.twoFA) score += 2;
    if (!s.ipLock) score += 1;
    if (!s.audit) score += 2;
    if (s.maintenance) score += 1;

    if (score >= 4) return "DANGER";
    if (score >= 2) return "WARN";
    return "NORMAL";
  }

  function renderHeader() {
    const initials = (state.name || "SA")
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((x) => x[0].toUpperCase())
      .join("");

    el.avatar.textContent = initials || "SA";
    el.name.textContent = state.name;
    el.login.textContent = state.login;
    el.email.textContent = state.email;
    el.sessions.textContent = String(state.sessions);
    el.lastLogin.textContent = state.lastLogin;
  }

  function renderSecurity() {
    const s = state.security;
    el.v2fa.textContent = s.twoFA ? "ON" : "OFF";
    el.vIp.textContent = s.ipLock ? "ON" : "OFF";
    el.vAudit.textContent = s.audit ? "ON" : "OFF";
    el.vMaint.textContent = s.maintenance ? "ON" : "OFF";

    const risk = calcRisk();
    el.riskPill.textContent = risk;

    el.riskPill.classList.remove("pill-blue", "pill-warn", "pill-danger");
    if (risk === "NORMAL") el.riskPill.classList.add("pill-blue");
    if (risk === "WARN") el.riskPill.classList.add("pill-warn");
    if (risk === "DANGER") el.riskPill.classList.add("pill-danger");
  }

  function setBar(barEl, txtEl, value) {
    const v = Math.max(0, Math.min(100, value));
    barEl.style.width = v + "%";
    txtEl.textContent = v + "%";
  }

  function startHealth() {
    stopHealth();
    const tick = () => {
      // demo: random
      setBar(el.cpuBar, el.cpuTxt, 20 + Math.floor(Math.random() * 60));
      setBar(el.ramBar, el.ramTxt, 25 + Math.floor(Math.random() * 55));
      setBar(el.diskBar, el.diskTxt, 30 + Math.floor(Math.random() * 45));
    };
    tick();
    healthTimer = setInterval(tick, 1800);
  }

  function stopHealth() {
    if (healthTimer) clearInterval(healthTimer);
    healthTimer = null;
  }

  function renderLogs() {
    const q = (el.search.value || "").trim().toLowerCase();
    const lvl = el.level.value;

    let out = [...logs];
    if (lvl !== "all") out = out.filter((x) => x.lvl === lvl);

    if (q) {
      out = out.filter((x) => {
        const hay = `${x.t} ${x.lvl} ${x.user} ${x.act} ${x.ip}`.toLowerCase();
        return hay.includes(q);
      });
    }

    el.tbody.innerHTML = out
      .slice(0, 200)
      .map((x) => {
        return `
          <tr>
            <td>${escapeHtml(x.t)}</td>
            <td><span class="lvl ${escapeHtml(x.lvl)}">${escapeHtml(x.lvl.toUpperCase())}</span></td>
            <td>${escapeHtml(x.user)}</td>
            <td>${escapeHtml(x.act)}</td>
            <td>${escapeHtml(x.ip)}</td>
          </tr>
        `;
      })
      .join("");
  }

  function addLog(lvl, user, act) {
    logs.unshift({ t: nowText(), lvl, user, act, ip: randomIp() });
    saveLogs();
    renderLogs();
  }

  // Modal
  function openModal() {
    el.modal.classList.add("show");
    el.modalTitle.textContent = "Admin qo‘shish";

    el.mFullname.value = "";
    el.mLogin.value = "";
    el.mEmail.value = "";
    el.mRole.value = "admin";
    el.mNote.value = "";
  }
  function closeModal() {
    el.modal.classList.remove("show");
  }

  function bind() {
    // filters
    el.search.addEventListener("input", renderLogs);
    el.level.addEventListener("change", renderLogs);

    // actions
    el.btnRefresh.addEventListener("click", () => {
      if (!confirmAction("Tasdiqlash", "Superadmin panel yangilansinmi?")) return;
      toast("Yangilandi", "Ma’lumotlar qayta ko‘rsatildi.");
      renderAll();
    });

    el.btnLockdown.addEventListener("click", () => {
      if (!confirmAction("Juda muhim!", "Lockdown yoqilsinmi? Bu barcha sessiyalarni cheklashi mumkin.")) return;
      state.security.maintenance = true;
      state.security.ipLock = true;
      saveState();
      renderSecurity();
      addLog("danger", state.login, "LOCKDOWN yoqildi (maintenance+ip lock)");
      toast("Lockdown", "Lockdown yoqildi.", "Maintenance=ON, IP Lock=ON");
    });

    el.btnEditProfile.addEventListener("click", () => {
      toast("Profil", "Hozircha demo. Keyin profil tahriri qo‘shamiz.");
      addLog("info", state.login, "Profil oynasi chaqirildi (demo)");
    });

    el.btnRotateKeys.addEventListener("click", () => {
      if (!confirmAction("Tasdiqlash", "Kalitlarni yangilash (rotate keys) qilinsinmi?")) return;
      addLog("warn", state.login, "Security keys rotated (demo)");
      toast("Kalitlar", "Kalitlar yangilandi (demo).");
    });

    el.btnEndSessions.addEventListener("click", () => {
      if (!confirmAction("Tasdiqlash", "Barcha sessiyalar yakunlansinmi?")) return;
      state.sessions = 0;
      saveState();
      renderHeader();
      addLog("warn", state.login, "Barcha sessiyalar yakunlandi");
      toast("Sessiya", "Sessiyalar yakunlandi.");
    });

    // toggles
    el.toggle2fa.addEventListener("click", () => {
      if (!confirmAction("Tasdiqlash", "2FA holatini o‘zgartiraymi?")) return;
      state.security.twoFA = !state.security.twoFA;
      saveState();
      renderSecurity();
      addLog("info", state.login, `2FA ${state.security.twoFA ? "ON" : "OFF"}`);
      toast("2FA", `2FA ${state.security.twoFA ? "yoqildi" : "o‘chirildi"}.`);
    });

    el.toggleIp.addEventListener("click", () => {
      if (!confirmAction("Tasdiqlash", "IP Lock holatini o‘zgartiraymi?")) return;
      state.security.ipLock = !state.security.ipLock;
      saveState();
      renderSecurity();
      addLog("info", state.login, `IP Lock ${state.security.ipLock ? "ON" : "OFF"}`);
      toast("IP Lock", `IP Lock ${state.security.ipLock ? "yoqildi" : "o‘chirildi"}.`);
    });

    el.toggleAudit.addEventListener("click", () => {
      if (!confirmAction("Tasdiqlash", "Audit log holatini o‘zgartiraymi?")) return;
      state.security.audit = !state.security.audit;
      saveState();
      renderSecurity();
      addLog("warn", state.login, `Audit ${state.security.audit ? "ON" : "OFF"}`);
      toast("Audit", `Audit ${state.security.audit ? "yoqildi" : "o‘chirildi"}.`);
    });

    el.toggleMaint.addEventListener("click", () => {
      if (!confirmAction("Tasdiqlash", "Maintenance holatini o‘zgartiraymi?")) return;
      state.security.maintenance = !state.security.maintenance;
      saveState();
      renderSecurity();
      addLog("warn", state.login, `Maintenance ${state.security.maintenance ? "ON" : "OFF"}`);
      toast("Maintenance", `Maintenance ${state.security.maintenance ? "yoqildi" : "o‘chirildi"}.`);
    });

    // system ops
    el.btnBackup.addEventListener("click", () => {
      if (!confirmAction("Tasdiqlash", "Backup olish (demo) boshlansinmi?")) return;
      addLog("info", state.login, "Backup started (demo)");
      toast("Backup", "Backup tayyorlanmoqda...", "Demo rejim");
      setTimeout(() => toast("Backup", "Backup yakunlandi (demo)."), 900);
    });

    el.btnExport.addEventListener("click", () => {
      toast("Export", "Sozlamalar export (demo).");
      addLog("info", state.login, "Config exported (demo)");
    });

    el.btnPolicy.addEventListener("click", () => {
      toast("Policy", "Policy sahifasi keyingi bosqichda qo‘shiladi.");
      addLog("info", state.login, "Policy viewed (demo)");
    });

    el.btnPing.addEventListener("click", () => {
      toast("Ping", "Ping OK (demo).");
      addLog("info", state.login, "Ping check OK (demo)");
    });

    el.btnClearCache.addEventListener("click", () => {
      if (!confirmAction("Tasdiqlash", "Cache tozalansinmi?")) return;
      toast("Cache", "Cache tozalandi (demo).");
      addLog("warn", state.login, "Cache cleared (demo)");
    });

    el.btnRestartUi.addEventListener("click", () => {
      if (!confirmAction("Tasdiqlash", "UI restart qilinsinmi?")) return;
      toast("UI", "UI restart (demo).");
      addLog("warn", state.login, "UI restart triggered (demo)");
    });

    // logs buttons
    el.btnAddLog.addEventListener("click", () => {
      addLog("info", "system", "Test log qo‘shildi");
      toast("Log", "Test log qo‘shildi.");
    });

    el.btnClearLog.addEventListener("click", () => {
      if (!confirmAction("Tasdiqlash", "Audit log tozalansinmi?")) return;
      logs = [];
      saveLogs();
      renderLogs();
      toast("Tozalandi", "Audit log tozalandi.");
    });

    // modal open
    el.btnNewAdmin.addEventListener("click", () => {
      if (!confirmAction("Tasdiqlash", "Yangi admin qo‘shish oynasini ochaymi?")) return;
      openModal();
      toast("Modal", "Admin qo‘shish oynasi ochildi.");
    });

    // modal close
    el.modalClose.addEventListener("click", closeModal);
    el.modalCancel.addEventListener("click", closeModal);
    el.modal.addEventListener("click", (e) => { if (e.target === el.modal) closeModal(); });

    // modal save
    el.modalSave.addEventListener("click", () => {
      const fullname = (el.mFullname.value || "").trim();
      const login = (el.mLogin.value || "").trim();
      const email = (el.mEmail.value || "").trim();
      const role = el.mRole.value;

      if (!fullname || !login || !email) {
        toast("Xatolik", "F.I.Sh, Login va Email majburiy.");
        return;
      }

      if (!confirmAction("Tasdiqlash", `Yangi admin saqlansinmi?\n\n${fullname} (${role})`)) return;

      addLog("info", state.login, `Admin qo‘shildi: ${login} (${role})`);
      toast("Saqlandi", `Yangi admin: ${login} (${role})`, "Demo rejim");
      closeModal();
    });
  }

  function renderAll() {
    renderHeader();
    renderSecurity();
    renderLogs();
    startHealth();
  }

  function init() {
    state = loadState();
    logs = loadLogs();
    seed();
    bind();
    renderAll();
    toast("Tayyor", "Superadmin moduli ishga tushdi.");
  }

  // SPA uchun init
  window.initSuperadmin = init;

  // Agar alohida ochilsa
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
