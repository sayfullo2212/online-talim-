/* =========================================================
  COURSE UPDATES — JS
========================================================= */

window.initCourseUpdates = function () {

  const updatesList = document.getElementById("updatesList");
  const filter = document.getElementById("filterStatus");
  const addBtn = document.getElementById("addUpdateBtn");

  // MOCK DATA (keyin backenddan keladi)
  let updates = [
    {
      id: 1,
      title: "Frontend kurs yangilandi",
      text: "HTML va CSS bo‘limlariga yangi darslar qo‘shildi.",
      date: "2025-01-20",
      status: "active"
    },
    {
      id: 2,
      title: "Backend kurs e’loni",
      text: "Node.js bo‘yicha yangi modul ishga tushdi.",
      date: "2025-01-18",
      status: "archived"
    }
  ];

  // RENDER
  function render(list) {
    updatesList.innerHTML = "";

    if (!list.length) {
      updatesList.innerHTML = `<p style="opacity:.7">Yangiliklar yo‘q</p>`;
      return;
    }

    list.forEach(item => {
      const card = document.createElement("div");
      card.className = "update-card";

      card.innerHTML = `
        <h3>${item.title}</h3>
        <p>${item.text}</p>

        <div class="update-meta">
          <span>${item.date}</span>
          <span class="badge ${item.status}">
            ${item.status === "active" ? "Faol" : "Arxiv"}
          </span>
        </div>

        <div class="card-actions">
          <button class="btn secondary">✏️ Tahrirlash</button>
          <button class="btn danger">🗑 O‘chirish</button>
        </div>
      `;

      updatesList.appendChild(card);
    });
  }

  // FILTER
  filter.addEventListener("change", () => {
    if (filter.value === "all") {
      render(updates);
    } else {
      render(updates.filter(u => u.status === filter.value));
    }
  });

  // ADD BUTTON
  addBtn.addEventListener("click", () => {
    alert("📝 Yangi kurs yangiligi qo‘shish (keyin modal ochiladi)");
  });

  // INIT
  render(updates);
};
