function initAudioMaterials(){

const table = document.getElementById("audioTable");
const search = document.getElementById("audioSearch");
const player = document.getElementById("audioPlayer");

let audios = [

{
name:"AI kirish audio",
course:"Artificial Intelligence",
duration:5,
status:"active",
src:"https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3"
},

{
name:"JavaScript audio",
course:"Frontend",
duration:7,
status:"active",
src:"https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3"
}

];

function renderAudios(){

let q = search.value.toLowerCase();

let filtered = audios.filter(a =>
a.name.toLowerCase().includes(q)
);

table.innerHTML = filtered.map((a,i)=>`

<tr>

<td>${i+1}</td>

<td>${a.name}</td>

<td>${a.course}</td>

<td>${a.duration} min</td>

<td class="status-${a.status}">
${a.status}
</td>

<td>

<span class="btn-play" onclick="playAudio(${i})">
▶
</span>

|

<span class="btn-delete" onclick="deleteAudio(${i})">
🗑
</span>

</td>

</tr>

`).join("");

document.getElementById("audioCount").innerText = audios.length;

let duration = audios.reduce((a,b)=>a+b.duration,0);

document.getElementById("audioDuration").innerText = duration+" min";

}

window.playAudio = function(i){

player.src = audios[i].src;

}

window.deleteAudio = function(i){

audios.splice(i,1);

renderAudios();

}

document.getElementById("addAudioBtn").onclick=()=>{

let name = prompt("Audio nomi:");

if(!name) return;

audios.push({

name:name,
course:"Frontend",
duration:4,
status:"active",
src:"https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3"

});

renderAudios();

}

search.addEventListener("input",renderAudios);

renderAudios();

}

window.initAudioMaterials = initAudioMaterials;