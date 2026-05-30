(function(){
"use strict";

const KEY="tebis_security";

const inputs = {
  minLength:document.getElementById("minLength"),
  requireUpper:document.getElementById("requireUpper"),
  requireNumber:document.getElementById("requireNumber"),
  requireSymbol:document.getElementById("requireSymbol"),
  maxAttempts:document.getElementById("maxAttempts"),
  sessionTimeout:document.getElementById("sessionTimeout"),
  enable2FA:document.getElementById("enable2FA"),
  ipWhitelist:document.getElementById("ipWhitelist"),
  ipBlacklist:document.getElementById("ipBlacklist"),
};

const levelFill=document.getElementById("levelFill");
const levelText=document.getElementById("levelText");

function load(){
  const data=JSON.parse(localStorage.getItem(KEY))||{};
  Object.keys(inputs).forEach(k=>{
    if(typeof inputs[k].checked!=="undefined")
      inputs[k].checked=data[k]||false;
    else
      inputs[k].value=data[k]||"";
  });
  updateLevel();
}

function save(){
  const data={};
  Object.keys(inputs).forEach(k=>{
    data[k]=(typeof inputs[k].checked!=="undefined")
      ?inputs[k].checked
      :inputs[k].value;
  });
  localStorage.setItem(KEY,JSON.stringify(data));
  updateLevel();
  alert("Sozlamalar saqlandi!");
}

function updateLevel(){
  let score=0;
  if(inputs.minLength.value>=10) score+=20;
  if(inputs.requireUpper.checked) score+=15;
  if(inputs.requireNumber.checked) score+=15;
  if(inputs.requireSymbol.checked) score+=15;
  if(inputs.enable2FA.checked) score+=20;
  if(inputs.maxAttempts.value<=5) score+=15;

  levelFill.style.width=score+"%";

  if(score<40){ levelFill.style.background="#ff5252"; levelText.textContent="Past"; }
  else if(score<70){ levelFill.style.background="#ff9800"; levelText.textContent="O‘rtacha"; }
  else{ levelFill.style.background="#00e676"; levelText.textContent="Yuqori"; }
}

document.getElementById("saveSecurity").onclick=save;

Object.values(inputs).forEach(el=>{
  el.addEventListener("change",updateLevel);
});

load();

})();