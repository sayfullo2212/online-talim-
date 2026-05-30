/* Ko'rish paneli — ochiq API */

window.ViewData = {
  async list(entity, query = {}) {
    const data = await EduPublic.list(entity, query);
    return data.items || [];
  },

  formatDate(d) {
    if (!d) return "—";
    return new Date(d).toLocaleDateString("uz-UZ");
  },

  fillTable(tbodyId, rows, columns) {
    const tbody = document.getElementById(tbodyId);
    if (!tbody) return;

    if (!rows.length) {
      tbody.innerHTML = `<tr><td colspan="${columns.length}" style="text-align:center;padding:24px;color:#64748b">Hozircha ma'lumot mavjud emas</td></tr>`;
      return;
    }

    tbody.innerHTML = rows
      .map((row, i) => {
        const cells = columns
          .map((col) => {
            const val = typeof col === "function" ? col(row, i) : row[col];
            return `<td>${val ?? "—"}</td>`;
          })
          .join("");
        return `<tr>${cells}</tr>`;
      })
      .join("");
  },

  fillCards(containerId, items, renderCard) {
    const el = document.getElementById(containerId);
    if (!el) return;
    if (!items.length) {
      el.innerHTML = `<p style="color:#64748b;padding:20px">Ma'lumot tez orada qo‘shiladi</p>`;
      return;
    }
    el.innerHTML = items.map(renderCard).join("");
  },
};
