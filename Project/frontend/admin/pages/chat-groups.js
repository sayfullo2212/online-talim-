/* =========================================================
  GROUP CHAT — JS
========================================================= */

(function () {

  window.initChatGroups = function () {

    const input = document.getElementById("groupMessageInput");
    const sendBtn = document.getElementById("groupSendBtn");
    const messages = document.getElementById("groupMessages");

    function sendGroupMessage() {
      const text = input.value.trim();
      if (!text) return;

      const msg = document.createElement("div");
      msg.className = "group-message sent";
      msg.innerHTML = `
        <strong>Siz:</strong>
        <p>${escapeHtml(text)}</p>
        <span>${new Date().toLocaleTimeString().slice(0,5)}</span>
      `;
      messages.appendChild(msg);
      messages.scrollTop = messages.scrollHeight;
      input.value = "";

      // DEMO AUTO RESPONSE
      setTimeout(() => {
        const reply = document.createElement("div");
        reply.className = "group-message received";
        reply.innerHTML = `
          <strong>Admin:</strong>
          <p>Xabar qabul qilindi ✅</p>
          <span>${new Date().toLocaleTimeString().slice(0,5)}</span>
        `;
        messages.appendChild(reply);
        messages.scrollTop = messages.scrollHeight;
      }, 900);
    }

    sendBtn.addEventListener("click", sendGroupMessage);
    input.addEventListener("keydown", e => {
      if (e.key === "Enter") sendGroupMessage();
    });

  };

  function escapeHtml(value) {
    if (value === null || value === undefined) return "";
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

})();
