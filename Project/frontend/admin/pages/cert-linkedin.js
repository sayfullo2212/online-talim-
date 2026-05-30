/* =========================================================
  LINKEDIN INTEGRATION — JS
========================================================= */

(function () {

  window.initLinkedIn = function () {
    const page = document.getElementById("linkedinPage");
    if (!page) return;

    const student = page.querySelector("#liStudent");
    const course = page.querySelector("#liCourse");
    const cert = page.querySelector("#liCert");
    const date = page.querySelector("#liDate");

    const btnConnect = page.querySelector("#btnConnect");
    const btnPreview = page.querySelector("#btnPreview");

    const preview = page.querySelector("#liPreview");
    const pCourse = page.querySelector("#pCourse");
    const pStudent = page.querySelector("#pStudent");
    const pCert = page.querySelector("#pCert");

    btnPreview.addEventListener("click", () => {
      if (!student.value || !course.value || !cert.value) {
        alert("Barcha maydonlarni to‘ldiring!");
        return;
      }

      pCourse.textContent = course.value;
      pStudent.textContent = student.value;
      pCert.textContent = "Credential ID: " + cert.value;

      preview.classList.remove("hidden");
    });

    btnConnect.addEventListener("click", () => {
      if (!student.value || !course.value || !cert.value) {
        alert("Avval ma’lumotlarni to‘ldiring!");
        return;
      }

      alert(
        "🔗 LinkedIn integratsiyasi (demo)\n\n" +
        "Keyingi bosqichda real LinkedIn API ulanadi."
      );

      // 👉 Bu joyga keyin:
      // LinkedIn OAuth
      // POST /certifications
      // credentialUrl yuboriladi
    });
  };

})();
