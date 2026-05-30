/* =========================================================
   CERTIFICATE GENERATOR — JS
========================================================= */

window.initCertificateGenerator = function () {
  console.log("🎓 Sertifikat generatsiyasi init");

  const nameInput = document.getElementById("studentName");
  const courseInput = document.getElementById("courseName");
  const dateInput = document.getElementById("issueDate");
  const numberInput = document.getElementById("certNumber");

  const preview = document.getElementById("certificatePreview");

  function updatePreview() {
    preview.querySelector(".name").innerText =
      nameInput.value || "Talaba ismi";
    preview.querySelector(".course").innerText =
      courseInput.value || "Kurs nomi";
    preview.querySelector(".date").innerText =
      dateInput.value || "Berilgan sana";
    preview.querySelector(".number").innerText =
      numberInput.value || "Sertifikat raqami";
  }

  [nameInput, courseInput, dateInput, numberInput].forEach(el => {
    el.addEventListener("input", updatePreview);
  });

  document.getElementById("btn-generate").onclick = () => {
    alert("✅ Sertifikat yaratildi (demo)");
  };

  document.getElementById("btn-download").onclick = () => {
    alert("⬇️ PDF yuklash (keyingi bosqich)");
  };
};
