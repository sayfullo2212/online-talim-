/* =========================================================
  SIMPLE CHAT — JS
========================================================= */

(function () {

  window.initChatSimple = function () {

    const input = document.getElementById("messageInput");
    const sendBtn = document.getElementById("sendBtn");
    const messages = document.getElementById("chatMessages");

    function sendMessage() {
      const text = input.value.trim();
      if (!text) return;

      const msg = document.createElement("div");
      msg.className = "message sent";
      msg.innerHTML = `
        <p>${escapeHtml(text)}</p>
        <span>${new Date().toLocaleTimeString().slice(0,5)}</span>
      `;
      messages.appendChild(msg);

      messages.scrollTop = messages.scrollHeight;
      input.value = "";

      // DEMO AUTO REPLY
      setTimeout(() => {
        const reply = document.createElement("div");
        reply.className = "message received";
        reply.innerHTML = `
          <p>Xabaringiz qabul qilindi ✅</p>
          <span>${new Date().toLocaleTimeString().slice(0,5)}</span>
        `;
        messages.appendChild(reply);
        messages.scrollTop = messages.scrollHeight;
      }, 800);
    }

    sendBtn.addEventListener("click", sendMessage);
    input.addEventListener("keydown", e => {
      if (e.key === "Enter") sendMessage();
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
