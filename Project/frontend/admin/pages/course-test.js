function initCourseTests(){

const table = document.getElementById("testsTable");
const search = document.getElementById("testSearch");

let tests = [

{
name:"JavaScript test",
course:"Frontend",
questions:20,
score:100,
time:30,
status:"active"
},

{
name:"AI asoslari",
course:"Artificial Intelligence",
questions:15,
score:80,
time:25,
status:"draft"
}

];

function renderTests(){

let q = search.value.toLowerCase();

let filtered = tests.filter(t =>
t.name.toLowerCase().includes(q)
);

table.innerHTML = filtered.map((t,i)=>`

<tr>

<td>${i+1}</td>

<td>${t.name}</td>

<td>${t.course}</td>

<td>${t.questions}</td>

<td>${t.score}</td>

<td>${t.time} min</td>

<td class="status-${t.status}">
${t.status}
</td>

<td>

<span class="btn-view">
👁
</span>

|

<span class="btn-delete" onclick="deleteTest(${i})">
🗑
</span>

</td>

</tr>

`).join("");

document.getElementById("testCount").innerText = tests.length;

document.getElementById("activeTests").innerText =
tests.filter(t=>t.status==="active").length;

document.getElementById("questionCount").innerText =
tests.reduce((a,b)=>a+b.questions,0);

}

window.deleteTest = function(i){

tests.splice(i,1);

renderTests();

}

document.getElementById("addTestBtn").onclick=()=>{

let name = prompt("Test nomi:");

if(!name) return;

tests.push({

name:name,
course:"Frontend",
questions:10,
score:50,
time:15,
status:"draft"

});

renderTests();

}

search.addEventListener("input",renderTests);

renderTests();

}

window.initCourseTests = initCourseTests;