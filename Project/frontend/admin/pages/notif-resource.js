/* =========================================================
   RESOURCE UPDATES — JS
========================================================= */

window.initResourceUpdates = function () {

  const list = document.getElementById("resourceList");
  const filter = document.getElementById("filterType");
  const addBtn = document.getElementById("addResourceBtn");

  // MOCK DATA
  let resources = [
    {
      id: 1,
      title: "HTML asoslari (Video)",
      desc: "Frontend boshlovchilar uchun video dars",
      type: "video",
      date: "2025-01-20"
    },
    {
      id: 2,
      title: "CSS qo‘llanma (PDF)",
      desc: "Zamonaviy dizaynlar bo‘yicha hujjat",
      type: "document",
      date: "2025-01-18"
    },
    {
      id: 3,
      title: "JavaScript audio dars",
      desc: "Asosiy tushunchalar audio formatda",
      type: "audio",
      date: "2025-01-16"
    }
  ];

  function render(data) {
    list.innerHTML = "";

    if (!data.length) {
      list.innerHTML = "<p style='opacity:.7'>Resurs topilmadi</p>";
      return;
    }

    data.forEach(r => {
      const card = document.createElement("div");
      card.className = "resource-card";

      card.innerHTML = `
        <h3>${r.title}</h3>
        <p>${r.desc}</p>

        <div class="resource-meta">
          <span>${r.date}</span>
          <span class="type ${r.type}">
            ${r.type.toUpperCase()}
          </span>
        </div>
      `;

      list.appendChild(card);
    });
  }

  // FILTER
  filter.addEventListener("change", () => {
    if (filter.value === "all") {
      render(resources);
    } else {
      render(resources.filter(r => r.type === filter.value));
    }
  });

  // ADD
  addBtn.addEventListener("click", () => {
    alert("📎 Yangi resurs qo‘shish (keyin modal ochiladi)");
  });

  // INIT
  render(resources);
};
