(function(){
"use strict";

const roleList = document.getElementById("roleList");
const permBody = document.getElementById("permBody");
const roleModal = document.getElementById("roleModal");
const roleNameInput = document.getElementById("roleNameInput");

let roles = [];
let currentRole = null;

const modules = ["Dashboard","Foydalanuvchilar","Kurslar","Sertifikatlar","Hisobot"];

function seed(){
  roles = [
    {id:1,name:"Admin",permissions:{}},
    {id:2,name:"Editor",permissions:{}},
    {id:3,name:"Viewer",permissions:{}}
  ];
  roles.forEach(r=>{
    modules.forEach(m=>{
      r.permissions[m]={view:true,create:false,edit:false,delete:false};
    });
  });
}

function renderRoles(){
  roleList.innerHTML = roles.map(r=>`
    <div class="role-item ${currentRole===r.id?'active':''}">
      <span onclick="selectRole(${r.id})">${r.name}</span>
      <div>
        <button onclick="cloneRole(${r.id})">📄</button>
        <button onclick="deleteRole(${r.id})">🗑</button>
      </div>
    </div>
  `).join("");
}

function renderPermissions(){
  if(!currentRole) return;
  const role = roles.find(r=>r.id===currentRole);
  permBody.innerHTML = modules.map(m=>`
    <tr>
      <td>${m}</td>
      ${["view","create","edit","delete"].map(p=>`
        <td>
          <input type="checkbox"
            ${role.permissions[m][p]?'checked':''}
            onchange="togglePerm('${m}','${p}')">
        </td>
      `).join("")}
    </tr>
  `).join("");
}

window.selectRole=function(id){
  currentRole=id;
  renderRoles();
  renderPermissions();
}

window.togglePerm=function(module,perm){
  const role=roles.find(r=>r.id===currentRole);
  role.permissions[module][perm]=!role.permissions[module][perm];
}

window.cloneRole=function(id){
  const role=roles.find(r=>r.id===id);
  const newRole = JSON.parse(JSON.stringify(role));
  newRole.id = Date.now();
  newRole.name = role.name+" Copy";
  roles.push(newRole);
  renderRoles();
}

window.deleteRole=function(id){
  roles=roles.filter(r=>r.id!==id);
  if(currentRole===id) currentRole=null;
  renderRoles();
  permBody.innerHTML="";
}

document.getElementById("addRoleBtn").onclick=()=>{
  roleModal.classList.add("show");
}

document.getElementById("closeModal").onclick=()=>{
  roleModal.classList.remove("show");
}

document.getElementById("cancelRole").onclick=()=>{
  roleModal.classList.remove("show");
}

document.getElementById("saveRole").onclick=()=>{
  const name=roleNameInput.value.trim();
  if(!name) return;
  const newRole={id:Date.now(),name,permissions:{}};
  modules.forEach(m=>{
    newRole.permissions[m]={view:false,create:false,edit:false,delete:false};
  });
  roles.push(newRole);
  roleModal.classList.remove("show");
  roleNameInput.value="";
  renderRoles();
}

document.getElementById("exportRoles").onclick=()=>{
  const data = JSON.stringify(roles,null,2);
  const blob = new Blob([data],{type:"application/json"});
  const url = URL.createObjectURL(blob);
  const a=document.createElement("a");
  a.href=url;
  a.download="roles.json";
  a.click();
}

document.getElementById("importRoles").onclick=()=>{
  const input=document.createElement("input");
  input.type="file";
  input.accept="application/json";
  input.onchange=e=>{
    const file=e.target.files[0];
    const reader=new FileReader();
    reader.onload=ev=>{
      roles=JSON.parse(ev.target.result);
      renderRoles();
      permBody.innerHTML="";
    }
    reader.readAsText(file);
  }
  input.click();
}

seed();
renderRoles();

})();