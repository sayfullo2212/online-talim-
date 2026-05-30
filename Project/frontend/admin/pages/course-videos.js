function initCourseVideos(){

const table = document.getElementById("videosTable");
const search = document.getElementById("videoSearch");
const player = document.getElementById("previewPlayer");

let videos = [

{
name:"JavaScript Kirish",
course:"Frontend",
duration:15,
status:"active",
src:"https://www.w3schools.com/html/mov_bbb.mp4",
thumb:"https://dummyimage.com/80x60/000/fff&text=JS"
},

{
name:"AI Kirish",
course:"Artificial Intelligence",
duration:12,
status:"active",
src:"https://www.w3schools.com/html/movie.mp4",
thumb:"https://dummyimage.com/80x60/000/fff&text=AI"
}

];

function renderVideos(){

let query = search.value.toLowerCase();

let filtered = videos.filter(v=>
v.name.toLowerCase().includes(query)
);

table.innerHTML = filtered.map((v,i)=>`

<tr>

<td>${i+1}</td>

<td>
<img src="${v.thumb}" class="thumb">
</td>

<td>${v.name}</td>

<td>${v.course}</td>

<td>${v.duration} min</td>

<td class="status-${v.status}">
${v.status}
</td>

<td>

<span class="btn-play" onclick="playVideo(${i})">
▶
</span>

|

<span class="btn-delete" onclick="deleteVideo(${i})">
🗑
</span>

</td>

</tr>

`).join("");

document.getElementById("videoCount").innerText = videos.length;

let duration = videos.reduce((a,b)=>a+b.duration,0);

document.getElementById("videoDuration").innerText = duration+" min";

document.getElementById("activeVideos").innerText =
videos.filter(v=>v.status==="active").length;

}

window.playVideo = function(i){

player.src = videos[i].src;

}

window.deleteVideo = function(i){

videos.splice(i,1);

renderVideos();

}

document.getElementById("addVideoBtn").onclick=()=>{

const name = prompt("Video nomi:");

if(!name) return;

videos.push({

name:name,
course:"Frontend",
duration:10,
status:"active",
src:"https://www.w3schools.com/html/mov_bbb.mp4",
thumb:"https://dummyimage.com/80x60/000/fff&text=NEW"

});

renderVideos();

}

search.addEventListener("input",renderVideos);

renderVideos();

}

window.initCourseVideos = initCourseVideos;