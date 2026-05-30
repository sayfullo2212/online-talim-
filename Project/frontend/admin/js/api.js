/* =========================================================
   TEBIS / Online Ta'lim — Markaziy API klienti
========================================================= */

const API_BASE_URL =
  window.location.origin.includes("localhost") ||
  window.location.origin.includes("127.0.0.1")
    ? `${window.location.origin}/api`
    : "http://localhost:5000/api";

const AUTH_TOKEN_KEY = "edu_auth_token";
const AUTH_USER_KEY = "edu_auth_user";
const STUDENT_SCOPE = "student";
const MANAGE_SCOPE = "manage";

function isManageContext() {
  return window.location.pathname.includes("/manage/");
}

function getStorage(scope = "auto") {
  if (scope === STUDENT_SCOPE) return localStorage;
  if (scope === MANAGE_SCOPE) return sessionStorage;
  return isManageContext() ? sessionStorage : localStorage;
}

function getToken(scope = "auto") {
  return getStorage(scope).getItem(AUTH_TOKEN_KEY);
}

function getUser(scope = "auto") {
  const raw = getStorage(scope).getItem(AUTH_USER_KEY);
  return raw ? JSON.parse(raw) : null;
}

function setAuth(token, user, scope = "auto") {
  const storage = getStorage(scope);
  storage.setItem(AUTH_TOKEN_KEY, token);
  storage.setItem(AUTH_USER_KEY, JSON.stringify(user));
}

function clearAuth(scope = "auto") {
  const storage = getStorage(scope);
  storage.removeItem(AUTH_TOKEN_KEY);
  storage.removeItem(AUTH_USER_KEY);
}

function requireAuth(scope = "auto") {
  if (!getToken(scope)) {
    window.location.href = "/admin/login.html";
    return false;
  }
  return true;
}

function isAuthenticated(scope = "auto") {
  return Boolean(getToken(scope));
}

function setStudentAuth(token, user) {
  clearAuth(MANAGE_SCOPE);
  setAuth(token, user, STUDENT_SCOPE);
}

function setManageAuth(token, user) {
  clearAuth(STUDENT_SCOPE);
  setAuth(token, user, MANAGE_SCOPE);
}

function isStudentAuthenticated() {
  return isAuthenticated(STUDENT_SCOPE);
}

function isManageAuthenticated() {
  return isAuthenticated(MANAGE_SCOPE);
}

async function apiRequest(path, options = {}) {
  const headers = { ...(options.headers || {}) };

  if (options.body && !(options.body instanceof FormData)) {
    headers["Content-Type"] = headers["Content-Type"] || "application/json";
  }

  const token = getToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));

  if (response.status === 401) {
    clearAuth();
    window.location.href = "/admin/login.html";
    throw new Error(data.message || "Avtorizatsiya talab qilinadi");
  }

  if (!response.ok) {
    throw new Error(data.message || `So‘rov xatosi (${response.status})`);
  }

  return data;
}

function updateHeaderUser() {
  const user = getUser();
  const nameEl = document.getElementById("profileName");
  const roleEl = document.getElementById("profileRole");
  const emailEl = document.getElementById("profileEmail");
  const avatarEl = document.getElementById("profileAvatar");
  const guestActions = document.getElementById("profileGuestActions");
  const authActions = document.getElementById("profileAuthActions");
  const logoutBtn = document.getElementById("profileLogoutBtn");

  if (user) {
    if (nameEl) nameEl.textContent = user.fullName || "Foydalanuvchi";
    if (roleEl) roleEl.textContent = user.role || "STUDENT";
    if (emailEl) emailEl.textContent = user.email || "";
    if (avatarEl) avatarEl.textContent = (user.fullName || "U").trim().charAt(0).toUpperCase();
    if (guestActions) guestActions.classList.add("hidden");
    if (authActions) authActions.classList.remove("hidden");
    if (logoutBtn) logoutBtn.classList.remove("hidden");
  } else {
    if (nameEl) nameEl.textContent = "Mehmon";
    if (roleEl) roleEl.textContent = "Kirish kerak";
    if (emailEl) emailEl.textContent = "Login qilish yoki profilni tanlash uchun oching";
    if (avatarEl) avatarEl.textContent = "U";
    if (guestActions) guestActions.classList.remove("hidden");
    if (authActions) authActions.classList.add("hidden");
    if (logoutBtn) logoutBtn.classList.add("hidden");
  }
}

function logout() {
  clearAuth(STUDENT_SCOPE);
  clearAuth(MANAGE_SCOPE);
  window.location.href = "/admin/login.html";
}

window.EduAPI = {
  API_BASE_URL,
  getToken,
  getUser,
  setAuth,
  setStudentAuth,
  setManageAuth,
  clearAuth,
  isAuthenticated,
  isStudentAuthenticated,
  isManageAuthenticated,
  requireAuth,
  apiRequest,
  updateHeaderUser,
  logout,
};
