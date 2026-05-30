/* =========================================================
  QR CHECK — JS
========================================================= */

(function () {

  window.initQrCheck = function () {
    const page = document.getElementById("qrPage");
    if (!page) return;

    const certCode = page.querySelector("#certCode");
    const qrFile = page.querySelector("#qrFile");
    const btnCheck = page.querySelector("#btnCheck");
    const btnReset = page.querySelector("#btnReset");

    const result = page.querySelector("#qrResult");
    const box = page.querySelector("#resultBox");

    const resTitle = page.querySelector("#resTitle");
    const resStudent = page.querySelector("#resStudent");
    const resCourse = page.querySelector("#resCourse");
    const resDate = page.querySelector("#resDate");
    const resStatus = page.querySelector("#resStatus");

    // DEMO DATA (keyin backend ulanadi)
    const DEMO_CERTS = {
      "CERT-2025-001": {
        student: "Karimova Malika",
        course: "Frontend Development",
        date: "12.01.2025",
        status: "Haqiqiy"
      },
      "CERT-2025-002": {
        student: "Aliyev Aziz",
        course: "Sun'iy intellekt",
        date: "08.01.2025",
        status: "Haqiqiy"
      }
    };

    btnCheck.addEventListener("click", () => {
      const code = certCode.value.trim();

      if (!code && !qrFile.files.length) {
        alert("Iltimos sertifikat raqamini yoki QR faylni kiriting!");
        return;
      }

      // DEMO: faqat kod orqali
      const data = DEMO_CERTS[code];

      result.classList.remove("hidden");

      if (data) {
        box.className = "result-box success";
        resTitle.textContent = "Sertifikat tasdiqlandi ✅";
        resStudent.textContent = data.student;
        resCourse.textContent = data.course;
        resDate.textContent = data.date;
        resStatus.textContent = data.status;
      } else {
        box.className = "result-box error";
        resTitle.textContent = "Sertifikat topilmadi ❌";
        resStudent.textContent = "-";
        resCourse.textContent = "-";
        resDate.textContent = "-";
        resStatus.textContent = "Noma’lum";
      }
    });

    btnReset.addEventListener("click", () => {
      certCode.value = "";
      qrFile.value = "";
      result.classList.add("hidden");
    });
  };

})();
