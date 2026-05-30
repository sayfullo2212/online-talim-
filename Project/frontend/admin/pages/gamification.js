function initGamification(){

const leaderboard = document.getElementById("leaderboard");
const badgeList = document.getElementById("badgeList");

let users = [

{name:"Ali", points:120, badges:3},
{name:"Sardor", points:90, badges:2},
{name:"Madina", points:70, badges:1}

];

let badges = [

{name:"Boshlovchi", icon:"🥉"},
{name:"Faol foydalanuvchi", icon:"🥈"},
{name:"Ekspert", icon:"🥇"}

];

function renderLeaderboard(){

leaderboard.innerHTML = users.map((u,i)=>`

<tr>

<td>${i+1}</td>
<td>${u.name}</td>
<td>${u.points}</td>
<td>${u.badges}</td>

</tr>

`).join("");

document.getElementById("totalUsers").innerText = users.length;

let totalPoints = users.reduce((a,b)=>a+b.points,0);

document.getElementById("totalPoints").innerText = totalPoints;

}

function renderBadges(){

badgeList.innerHTML = badges.map(b=>`

<div class="badge-card">

<div class="badge-icon">${b.icon}</div>

<div>${b.name}</div>

</div>

`).join("");

document.getElementById("totalBadges").innerText = badges.length;

}

document.getElementById("addBadge").onclick=()=>{

const name = prompt("Badge nomi:");

if(!name) return;

badges.push({

name:name,
icon:"🏅"

});

renderBadges();

}

renderLeaderboard();
renderBadges();

}

window.initGamification = initGamification;