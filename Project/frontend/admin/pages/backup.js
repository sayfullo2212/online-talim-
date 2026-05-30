function initBackup(){

const table = document.getElementById("backupTable");

let backups = [

{
date:"2026-03-05",
name:"backup_2026_03_05",
size:"12 MB"
},

{
date:"2026-03-04",
name:"backup_2026_03_04",
size:"10 MB"
}

];

function renderBackups(){

table.innerHTML = backups.map((b,i)=>`

<tr>

<td>${b.date}</td>

<td>${b.name}</td>

<td>${b.size}</td>

<td>

<span class="btn-download" onclick="downloadBackup(${i})">
⬇ Yuklab olish
</span>

|

<span class="btn-restore" onclick="restoreBackup(${i})">
♻ Tiklash
</span>

|

<span class="btn-delete" onclick="deleteBackup(${i})">
🗑 O'chirish
</span>

</td>

</tr>

`).join("");

document.getElementById("backupCount").innerText = backups.length;

}

window.downloadBackup = function(i){

const data = JSON.stringify(backups[i],null,2);

const blob = new Blob([data],{type:"application/json"});

const url = URL.createObjectURL(blob);

const a = document.createElement("a");
a.href=url;
a.download = backups[i].name + ".json";
a.click();

}

window.restoreBackup = function(i){

alert("Backup tiklandi: " + backups[i].name);

}

window.deleteBackup = function(i){

backups.splice(i,1);
renderBackups();

}

document.getElementById("createBackup").onclick = ()=>{

const now = new Date();

const newBackup = {

date: now.toISOString().slice(0,10),

name: "backup_"+Date.now(),

size: Math.floor(Math.random()*20+5)+" MB"

};

backups.unshift(newBackup);

renderBackups();

}

renderBackups();

}

window.initBackup = initBackup;