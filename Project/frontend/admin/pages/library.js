/* =================================
   RESURSLAR KUTUBXONASI SCRIPT
================================= */

window.initLibrary = function () {
  console.log("📚 Resurslar kutubxonasi yuklandi");

  const resources = [
    {
      title: "HTML asoslari",
      type: "pdf",
      desc: "Boshlang‘ich HTML qo‘llanma",
    },
    {
      title: "JavaScript darslari",
      type: "video",
      desc: "Amaliy video darslar to‘plami",
    },
    {
      title: "CSS audio sharh",
      type: "audio",
      desc: "CSS bo‘yicha audio tushuntirish",
    },
    {
      title: "MDN Web Docs",
      type: "link",
      desc: "Rasmiy web hujjatlar",
    },
  ];

  const grid = document.getElementById("libraryGrid");
  const searchInput = document.getElementById("searchInput");
  const typeFilter = document.getElementById("typeFilter");

  function render(list) {
    grid.innerHTML = "";

    list.forEach((res) => {
      const card = document.createElement("div");
      card.className = "resource-card";

      card.innerHTML = `
        <div class="resource-type">${res.type.toUpperCase()}</div>
        <div class="resource-title">${res.title}</div>
        <div class="resource-desc">${res.desc}</div>
        <div class="resource-actions">
          <button class="btn-view">Ochish</button>
          <button class="btn-delete">O‘chirish</button>
        </div>
      `;

      grid.appendChild(card);
    });
  }

  function filterResources() {
    const q = searchInput.value.toLowerCase();
    const t = typeFilter.value;

    const filtered = resources.filter((r) => {
      const matchText = r.title.toLowerCase().includes(q);
      const matchType = t === "all" || r.type === t;
      return matchText && matchType;
    });

    render(filtered);
  }

  searchInput.addEventListener("input", filterResources);
  typeFilter.addEventListener("change", filterResources);

  render(resources);
};
