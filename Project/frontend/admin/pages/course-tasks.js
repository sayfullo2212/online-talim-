function initAssignments(){

const table = document.getElementById("assignTable");
const search = document.getElementById("assignSearch");

let assignments = [

{
name:"JavaScript loyiha",
course:"Frontend",
score:100,
deadline:"2026-04-01",
status:"active"
},

{
name:"AI model yaratish",
course:"Artificial Intelligence",
score:120,
deadline:"2026-04-10",
status:"active"
}

];

function renderAssignments(){

let q = search.value.toLowerCase();

let filtered = assignments.filter(a =>
a.name.toLowerCase().includes(q)
);

table.innerHTML = filtered.map((a,i)=>`

<tr>

<td>${i+1}</td>

<td>${a.name}</td>

<td>${a.course}</td>

<td>${a.score}</td>

<td>${a.deadline}</td>

<td class="status-${a.status}">
${a.status}
</td>

<td>

<span class="btn-view">
👁
</span>

|

<span class="btn-delete" onclick="deleteAssign(${i})">
🗑
</span>

</td>

</tr>

`).join("");

document.getElementById("assignCount").innerText = assignments.length;

document.getElementById("activeAssign").innerText =
assignments.filter(a=>a.status==="active").length;

document.getElementById("deadlineCount").innerText =
assignments.filter(a=>a.deadline).length;

}

window.deleteAssign = function(i){

assignments.splice(i,1);

renderAssignments();

}

document.getElementById("addAssignBtn").onclick=()=>{

let name = prompt("Topshiriq nomi:");

if(!name) return;

assignments.push({

name:name,
course:"Frontend",
score:100,
deadline:"2026-04-20",
status:"active"

});

renderAssignments();

}

search.addEventListener("input",renderAssignments);

renderAssignments();

}

window.initAssignments = initAssignments;