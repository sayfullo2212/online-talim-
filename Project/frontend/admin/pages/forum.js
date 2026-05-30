function initForum(){

const table = document.getElementById("forumTopics");
const search = document.getElementById("forumSearch");

let topics = [

{
title:"JavaScript qanday o‘rganiladi?",
author:"Ali",
posts:12,
likes:20,
status:"open"
},

{
title:"AI dasturlash yo‘li",
author:"Sardor",
posts:7,
likes:14,
status:"open"
},

{
title:"Frontend roadmap",
author:"Madina",
posts:5,
likes:8,
status:"closed"
}

];

function renderTopics(){

let query = search.value.toLowerCase();

let filtered = topics.filter(t=>
t.title.toLowerCase().includes(query)
);

table.innerHTML = filtered.map((t,i)=>`

<tr>

<td>${i+1}</td>

<td>${t.title}</td>

<td>${t.author}</td>

<td>${t.posts}</td>

<td>${t.likes}</td>

<td class="status-${t.status}">
${t.status}
</td>

<td>

<span class="btn-pin" onclick="pinTopic(${i})">
📌
</span>

|

<span class="btn-delete" onclick="deleteTopic(${i})">
🗑
</span>

</td>

</tr>

`).join("");

document.getElementById("topicCount").innerText = topics.length;

let posts = topics.reduce((a,b)=>a+b.posts,0);

document.getElementById("postCount").innerText = posts;

document.getElementById("activeUsers").innerText = 3;

}

window.deleteTopic = function(i){

topics.splice(i,1);

renderTopics();

}

window.pinTopic = function(i){

alert("Mavzu pinned");

}

document.getElementById("createTopic").onclick=()=>{

const title = prompt("Mavzu nomi:");

if(!title) return;

topics.push({

title:title,
author:"Admin",
posts:0,
likes:0,
status:"open"

});

renderTopics();

}

search.addEventListener("input",renderTopics);

renderTopics();

}

window.initForum = initForum;