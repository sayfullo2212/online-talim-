document.addEventListener("DOMContentLoaded", () => {
  if (EduAPI.isAuthenticated()) {
    window.location.href = "/admin/index.html";
    return;
  }

  const form = document.getElementById("loginForm");
  const errorEl = document.getElementById("loginError");
  const btn = document.getElementById("loginBtn");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    errorEl.style.display = "none";
    btn.disabled = true;
    btn.textContent = "Kutilmoqda...";

    try {
      const email = document.getElementById("email").value.trim();
      const password = document.getElementById("password").value;

      const data = await EduAPI.apiRequest("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });

      EduAPI.setAuth(data.token, data.user);
      window.location.href = "/admin/index.html";
    } catch (err) {
      errorEl.textContent = err.message || "Kirish amalga oshmadi";
      errorEl.style.display = "block";
    } finally {
      btn.disabled = false;
      btn.textContent = "Tizimga kirish";
    }
  });
});
