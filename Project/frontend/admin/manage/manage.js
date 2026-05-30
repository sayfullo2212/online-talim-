/* Ma'lumotlarni boshqarish — professional CRUD */

let meta = { modules: [], groups: [] };
let currentEntity = null;
let currentItems = [];
let editingId = null;
let coursesCache = null;

const GROUP_LABELS = {
  asosiy: "Asosiy",
  kurslar: "Kurslar",
  resurslar: "Resurslar",
  testlar: "Testlar",
  sertifikat: "Sertifikatlar",
  hisobot: "Hisobot",
  bildirishnoma: "Bildirishnomalar",
  chat: "Chat",
  faollik: "Faollik",
  tizim: "Tizim",
};

const FIELD_LABELS = {
  title: "Sarlavha",
  status: "Holat",
  type: "Turi",
  createdAt: "Yaratilgan",
  publishedAt: "Nashr sanasi",
  passingScore: "O‘tish balli",
  courseId: "Kurs",
};

document.addEventListener("DOMContentLoaded", async () => {
  if (!EduAdmin.requireAuth()) return;

  const user = EduAdmin.getUser();
  const nameEl = document.getElementById("adminUserName");
  if (user && nameEl) {
    nameEl.textContent = `${user.fullName} · ${user.role}`;
  }

  updateFooterClock();
  setInterval(updateFooterClock, 60000);

  document.getElementById("btnAdd").onclick = openCreate;
  document.getElementById("btnRefresh").onclick = () => currentEntity && loadItems();
  document.getElementById("btnSave").onclick = saveItem;
  document.getElementById("btnCancel").onclick = closeModal;
  document.getElementById("btnModalClose").onclick = closeModal;
  document.getElementById("searchInput").oninput = debounce(filterLocal, 300);

  document.getElementById("editModal").addEventListener("click", (e) => {
    if (e.target.id === "editModal") closeModal();
  });

  try {
    await loadMeta();
  } catch (err) {
    showToast(err.message, "error");
  }
});

function updateFooterClock() {
  const el = document.getElementById("footerTime");
  if (el) {
    el.textContent = new Date().toLocaleString("uz-UZ", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  }
}

function showToast(message, type = "info") {
  const container = document.getElementById("toastContainer");
  const div = document.createElement("div");
  div.className = `toast ${type}`;
  div.textContent = message;
  container.appendChild(div);
  setTimeout(() => div.remove(), 4000);
}

function escapeHtml(str) {
  if (str === null || str === undefined) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

async function loadMeta() {
  const data = await EduAdmin.request("/cms/meta");
  meta = data;
  renderSidebar();
}

async function loadCourses() {
  if (coursesCache) return coursesCache;
  const data = await EduAdmin.request("/cms/helpers/courses");
  coursesCache = data.courses || [];
  return coursesCache;
}

function renderSidebar() {
  const sidebar = document.getElementById("sidebar");
  sidebar.innerHTML = "";

  meta.groups.forEach((group) => {
    const div = document.createElement("div");
    div.className = "sidebar-group";
    div.innerHTML = `<h4>${GROUP_LABELS[group] || group}</h4>`;

    meta.modules
      .filter((m) => m.group === group)
      .forEach((mod) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.textContent = mod.labelUz;
        btn.dataset.entity = mod.key;
        btn.onclick = () => selectModule(mod.key);
        div.appendChild(btn);
      });

    sidebar.appendChild(div);
  });

  const hash = location.hash.replace("#", "");
  const initial = meta.modules.find((m) => m.key === hash)?.key || meta.modules[0]?.key;
  if (initial) selectModule(initial);
}

function getModule(key) {
  return meta.modules.find((m) => m.key === key);
}

async function selectModule(key) {
  currentEntity = key;
  editingId = null;
  location.hash = key;

  document.querySelectorAll(".sidebar-group button").forEach((b) => {
    b.classList.toggle("active", b.dataset.entity === key);
  });

  const mod = getModule(key);
  document.getElementById("moduleHeader").innerHTML = `
    <h2>${escapeHtml(mod.labelUz)}</h2>
    <p>Ko‘rish sahifasi:
      <a href="/admin/index.html" onclick="localStorage.setItem('loadPage','${mod.viewPage}');return true;">
        ${escapeHtml(mod.viewPage)}
      </a>
    </p>
  `;

  await loadItems();
}

async function loadItems() {
  const mod = getModule(currentEntity);
  const data = await EduAdmin.request(`/cms/${currentEntity}`);
  currentItems = data.items || [];

  const head = document.getElementById("tableHead");
  head.innerHTML = `<tr>
    ${mod.listFields.map((f) => `<th>${FIELD_LABELS[f] || f}</th>`).join("")}
    <th>Amallar</th>
  </tr>`;

  renderTable(currentItems);
}

function renderTable(items) {
  const mod = getModule(currentEntity);
  const body = document.getElementById("tableBody");

  if (!items.length) {
    body.innerHTML = `<tr><td colspan="${mod.listFields.length + 1}" class="empty">
      Ma'lumot yo‘q — «Yangi qo‘shish» tugmasini bosing
    </td></tr>`;
    return;
  }

  body.innerHTML = items
    .map((row) => {
      const cells = mod.listFields
        .map((f) => `<td>${formatCell(row[f], f)}</td>`)
        .join("");
      return `<tr>
        ${cells}
        <td>
          <button type="button" class="btn small" onclick="editItem('${row.id}')">✏️ Tahrirlash</button>
          <button type="button" class="btn small warn" onclick="deleteItem('${row.id}')">🗑</button>
        </td>
      </tr>`;
    })
    .join("");
}

function formatCell(v, fieldName) {
  if (v === null || v === undefined || v === "") return "—";
  if (typeof v === "boolean") return v ? "Ha" : "Yo‘q";
  if (fieldName === "courseId" && coursesCache) {
    const c = coursesCache.find((x) => x.id === v);
    if (c) return escapeHtml(c.title);
  }
  if (typeof v === "string" && /^\d{4}-\d{2}-\d{2}/.test(v)) {
    return new Date(v).toLocaleString("uz-UZ");
  }
  const s = String(v);
  return escapeHtml(s.length > 80 ? s.slice(0, 80) + "…" : s);
}

function filterLocal() {
  const q = document.getElementById("searchInput").value.toLowerCase().trim();
  if (!q) return renderTable(currentItems);
  const mod = getModule(currentEntity);
  const filtered = currentItems.filter((row) =>
    mod.listFields.some((f) => String(row[f] ?? "").toLowerCase().includes(q)),
  );
  renderTable(filtered);
}

function openCreate() {
  editingId = null;
  document.getElementById("modalTitle").textContent = "Yangi yozuv qo‘shish";
  buildForm({});
  document.getElementById("editModal").classList.remove("hidden");
}

window.editItem = async function (id) {
  const row = currentItems.find((r) => r.id === id);
  if (!row) return;
  editingId = id;
  document.getElementById("modalTitle").textContent = "Yozuvni tahrirlash";
  await buildForm(row);
  document.getElementById("editModal").classList.remove("hidden");
};

async function buildForm(data) {
  const mod = getModule(currentEntity);
  const form = document.getElementById("editForm");

  const needsCourse = mod.fields.some((f) => f.relation === "course");
  if (needsCourse) await loadCourses();

  form.innerHTML = mod.fields
    .map((f) => {
      const val = data[f.name];
      const req = f.required ? '<span class="req">*</span>' : "";
      const fullClass =
        f.type === "textarea" ? "form-field full-width" : "form-field";
      const checkboxClass =
        f.type === "boolean" ? " form-field checkbox-field" : "";

      if (f.type === "textarea") {
        return `<div class="${fullClass}">
          <label>${escapeHtml(f.label)}${req}</label>
          <textarea name="${f.name}" rows="4">${escapeHtml(val ?? "")}</textarea>
        </div>`;
      }

      if (f.type === "select") {
        const opts = (f.options || [])
          .map(
            (o) =>
              `<option value="${escapeHtml(o.value)}" ${String(val) === o.value ? "selected" : ""}>${escapeHtml(o.label)}</option>`,
          )
          .join("");
        return `<div class="${fullClass}">
          <label>${escapeHtml(f.label)}${req}</label>
          <select name="${f.name}">${opts}</select>
        </div>`;
      }

      if (f.type === "relation" && f.relation === "course") {
        const opts =
          `<option value="">— Kurs tanlanmagan —</option>` +
          (coursesCache || [])
            .map(
              (c) =>
                `<option value="${c.id}" ${val === c.id ? "selected" : ""}>${escapeHtml(c.title)}</option>`,
            )
            .join("");
        return `<div class="${fullClass}">
          <label>${escapeHtml(f.label)}${req}</label>
          <select name="${f.name}">${opts}</select>
        </div>`;
      }

      if (f.type === "boolean") {
        return `<div class="${fullClass}${checkboxClass}">
          <label><input type="checkbox" name="${f.name}" ${val ? "checked" : ""}/> ${escapeHtml(f.label)}</label>
        </div>`;
      }

      let inputType = "text";
      if (f.type === "number") inputType = "number";
      if (f.type === "date") inputType = "datetime-local";
      if (f.type === "url") inputType = "url";

      let inputVal = val ?? "";
      if (f.type === "date" && inputVal) {
        try {
          inputVal = new Date(inputVal).toISOString().slice(0, 16);
        } catch {
          /* ignore */
        }
      }

      return `<div class="${fullClass}">
        <label>${escapeHtml(f.label)}${req}</label>
        <input type="${inputType}" name="${f.name}" value="${escapeHtml(String(inputVal))}" ${f.required ? "required" : ""}/>
      </div>`;
    })
    .join("");
}

async function saveItem() {
  const form = document.getElementById("editForm");
  const mod = getModule(currentEntity);
  const body = {};

  mod.fields.forEach((f) => {
    const el = form.querySelector(`[name="${f.name}"]`);
    if (!el) return;
    if (f.type === "boolean") {
      body[f.name] = el.checked;
    } else if (f.type === "number") {
      const v = el.value.trim();
      if (v !== "") body[f.name] = v;
    } else {
      body[f.name] = el.value;
    }
  });

  const btn = document.getElementById("btnSave");
  btn.disabled = true;
  btn.textContent = "Saqlanmoqda...";

  try {
    if (editingId) {
      await EduAdmin.request(`/cms/${currentEntity}/${editingId}`, {
        method: "PUT",
        body: JSON.stringify(body),
      });
      showToast("Muvaffaqiyatli yangilandi", "success");
    } else {
      await EduAdmin.request(`/cms/${currentEntity}`, {
        method: "POST",
        body: JSON.stringify(body),
      });
      showToast("Muvaffaqiyatli yaratildi", "success");
    }
    closeModal();
    await loadItems();
  } catch (err) {
    showToast(err.message || "Saqlash xatosi", "error");
  } finally {
    btn.disabled = false;
    btn.textContent = "💾 Saqlash";
  }
}

window.deleteItem = async function (id) {
  if (!confirm("Bu yozuvni o‘chirishni tasdiqlaysizmi?")) return;
  try {
    await EduAdmin.request(`/cms/${currentEntity}/${id}`, { method: "DELETE" });
    showToast("O‘chirildi", "success");
    await loadItems();
  } catch (err) {
    showToast(err.message, "error");
  }
};

function closeModal() {
  document.getElementById("editModal").classList.add("hidden");
}

function debounce(fn, ms) {
  let t;
  return (...args) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...args), ms);
  };
}

function logout() {
  EduAdmin.clearAuth();
  window.location.href = "/admin/manage/login.html";
}
