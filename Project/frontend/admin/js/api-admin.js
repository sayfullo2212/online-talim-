/* Himoyalangan API — boshqarish paneli (manage) uchun */

const ADMIN_API = `${window.location.origin}/api`;
const TOKEN_KEY = "edu_admin_token";
const USER_KEY = "edu_admin_user";
const LOGIN_URL = "/admin/manage/login.html";

function getToken() {
  return sessionStorage.getItem(TOKEN_KEY);
}

function getUser() {
  const raw = sessionStorage.getItem(USER_KEY);
  return raw ? JSON.parse(raw) : null;
}

function setAuth(token, user) {
  localStorage.removeItem("edu_auth_token");
  localStorage.removeItem("edu_auth_user");
  sessionStorage.setItem(TOKEN_KEY, token);
  sessionStorage.setItem(USER_KEY, JSON.stringify(user));
}

function clearAuth() {
  sessionStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(USER_KEY);
  localStorage.removeItem("edu_auth_token");
  localStorage.removeItem("edu_auth_user");
}

function isAuthenticated() {
  return Boolean(getToken());
}

function requireAuth() {
  if (!isAuthenticated()) {
    window.location.href = LOGIN_URL;
    return false;
  }
  const user = getUser();
  if (user && !["ADMIN", "TEACHER"].includes(user.role)) {
    clearAuth();
    window.location.href = LOGIN_URL;
    return false;
  }
  return true;
}

async function adminRequest(path, options = {}) {
  const headers = { ...(options.headers || {}) };

  if (!(options.body instanceof FormData)) {
    headers["Content-Type"] = headers["Content-Type"] || "application/json";
  }

  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(`${ADMIN_API}${path}`, { ...options, headers });
  const data = await response.json().catch(() => ({}));

  if (response.status === 401 || response.status === 403) {
    clearAuth();
    window.location.href = LOGIN_URL;
    throw new Error(data.message || "Ruxsat yo‘q");
  }

  if (!response.ok) {
    throw new Error(data.message || `Xato (${response.status})`);
  }

  return data;
}

window.EduAdmin = {
  getToken,
  getUser,
  setAuth,
  clearAuth,
  isAuthenticated,
  requireAuth,
  request: adminRequest,
  async login(email, password, role = "admin") {
    const data = await fetch(`${ADMIN_API}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password, type: role }),
    }).then((r) => r.json());

    if (!data.token) {
      throw new Error(data.message || "Kirish amalga oshmadi");
    }
    setAuth(data.token, data.user);
    return data;
  },
  logout() {
    clearAuth();
    window.location.href = "/admin/login.html";
  },
};
