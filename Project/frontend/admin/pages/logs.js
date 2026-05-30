function initMonitoring(){

const logTable = document.getElementById("logTableBody");
const search = document.getElementById("logSearch");
const filter = document.getElementById("logFilter");

let logs = [

{
time:"12:00",
type:"info",
user:"admin",
action:"Tizimga kirish",
ip:"192.168.1.10"
},

{
time:"12:03",
type:"warning",
user:"user1",
action:"3 marta login xato",
ip:"192.168.1.20"
},

{
time:"12:05",
type:"error",
user:"system",
action:"Server xatolik",
ip:"127.0.0.1"
}

];

function renderLogs(){

let query = search.value.toLowerCase();
let type = filter.value;

let filtered = logs.filter(log =>{

let matchType = type === "all" || log.type === type;

let matchSearch =
log.user.toLowerCase().includes(query) ||
log.action.toLowerCase().includes(query);

return matchType && matchSearch;

});

logTable.innerHTML = filtered.map(log=>`

<tr>

<td>${log.time}</td>

<td class="log-${log.type}">
${log.type.toUpperCase()}
</td>

<td>${log.user}</td>

<td>${log.action}</td>

<td>${log.ip}</td>

</tr>

`).join("");

}

search.addEventListener("input",renderLogs);
filter.addEventListener("change",renderLogs);

document.getElementById("clearLogs").onclick=()=>{
logs=[];
renderLogs();
}

document.getElementById("exportLogs").onclick=()=>{
const dataStr = JSON.stringify(logs,null,2);
const blob = new Blob([dataStr],{type:"application/json"});
const url = URL.createObjectURL(blob);

const a=document.createElement("a");
a.href=url;
a.download="logs.json";
a.click();
}

renderLogs();

}

window.initMonitoring = initMonitoring;