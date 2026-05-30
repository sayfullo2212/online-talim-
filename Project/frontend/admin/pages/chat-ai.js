/* =========================================================
  AI CHATBOT — JS
========================================================= */

(function () {

  window.initChatAi = function () {

    const input = document.getElementById("aiInput");
    const sendBtn = document.getElementById("aiSendBtn");
    const messages = document.getElementById("aiMessages");

    function addMessage(type, text) {
      const msg = document.createElement("div");
      msg.className = `ai-message ${type}`;
      msg.innerHTML = `
        <strong>${type === "user" ? "Siz" : "AI"}:</strong>
        <p>${escapeHtml(text)}</p>
      `;
      messages.appendChild(msg);
      messages.scrollTop = messages.scrollHeight;
    }

    function sendMessage() {
      const text = input.value.trim();
      if (!text) return;

      addMessage("user", text);
      input.value = "";

      // DEMO AI RESPONSE
      setTimeout(() => {
        addMessage(
          "bot",
          "Bu demo javob 🙂 Keyinchalik bu joyga haqiqiy AI (OpenAI / Local AI) ulanadi."
        );
      }, 900);
    }

    sendBtn.addEventListener("click", sendMessage);
    input.addEventListener("keydown", e => {
      if (e.key === "Enter") sendMessage();
    });

  };

  window.initAIChatbot = window.initChatAi;

  function escapeHtml(value) {
    if (value === null || value === undefined) return "";
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

})();
