/* Ochiq API — ko'rish paneli (sayt) uchun, login shart emas */

const API_BASE = `${window.location.origin}/api/public`;

async function publicRequest(path) {
  const response = await fetch(`${API_BASE}${path}`);
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || `Xato (${response.status})`);
  }
  return data;
}

window.EduPublic = {
  async stats() {
    return publicRequest("/stats");
  },
  async courses() {
    return publicRequest("/courses");
  },
  async course(id) {
    return publicRequest(`/courses/${id}`);
  },
  async reports() {
    return publicRequest("/reports/summary");
  },
  async list(entity, query = {}) {
    const q = new URLSearchParams(query).toString();
    return publicRequest(`/cms/${entity}${q ? `?${q}` : ""}`);
  },
};
