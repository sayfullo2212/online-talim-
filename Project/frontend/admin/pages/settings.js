function initSettings(){

const key = "admin_settings";

const siteName = document.getElementById("siteName");
const adminEmail = document.getElementById("adminEmail");
const siteLanguage = document.getElementById("siteLanguage");
const timezone = document.getElementById("timezone");
const maintenanceMode = document.getElementById("maintenanceMode");
const userRegistration = document.getElementById("userRegistration");
const apiKey = document.getElementById("apiKey");
const logoUpload = document.getElementById("logoUpload");
const logoPreview = document.getElementById("logoPreview");

function loadSettings(){

const data = JSON.parse(localStorage.getItem(key));

if(!data) return;

siteName.value = data.siteName || "";
adminEmail.value = data.adminEmail || "";
siteLanguage.value = data.siteLanguage || "uz";
timezone.value = data.timezone || "Asia/Tashkent";
maintenanceMode.checked = data.maintenanceMode || false;
userRegistration.checked = data.userRegistration || false;
apiKey.value = data.apiKey || "";
logoPreview.src = data.logo || "";

}

function saveSettings(){

const data = {

siteName: siteName.value,
adminEmail: adminEmail.value,
siteLanguage: siteLanguage.value,
timezone: timezone.value,
maintenanceMode: maintenanceMode.checked,
userRegistration: userRegistration.checked,
apiKey: apiKey.value,
logo: logoPreview.src

};

localStorage.setItem(key, JSON.stringify(data));

alert("Sozlamalar saqlandi");

}

logoUpload.addEventListener("change", function(){

const file = this.files[0];

const reader = new FileReader();

reader.onload = function(e){

logoPreview.src = e.target.result;

}

reader.readAsDataURL(file);

});

document.getElementById("saveSettings").onclick = saveSettings;

loadSettings();

}

window.initSettings = initSettings;