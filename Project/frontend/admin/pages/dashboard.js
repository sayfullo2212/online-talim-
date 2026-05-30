window.initDashboard = async function () {
  try {
    const data = await EduPublic.stats();

    const set = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.innerText = val ?? 0;
    };

    set("stat-users", "—");
    set("stat-courses", data.courses);
    set("stat-tests", data.tests);
    set("stat-issues", 0);

    const panels = document.querySelectorAll(".dashboard-grid .panel");
    if (panels[1]) {
      panels[1].innerHTML = `
        <h3>Tizim holati</h3>
        <p>🟢 Server: ${data.server || "Ishlayapti"}</p>
        <p>🟢 Ma’lumotlar bazasi: ${data.database || "Ulandi"}</p>
        <p>📰 Yangiliklar: ${data.news || 0}</p>
        <p>📚 Kutubxona: ${data.libraryResources || 0}</p>
      `;
    }
  } catch (err) {
    console.error("Dashboard:", err);
  }
};
