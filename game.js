import {TOTAL,LEVELS,newRound} from "./round.js";
"use strict";
const $=id=>document.getElementById(id);
const SIZE=256;
const progress=$("progress"), pads=$("pads"), feedback=$("feedback");
let round=[], log=[], index=0, score=0, phase="menu";
const COLORS=[["Tinte","#251a43"],["Blau","#1351ad"],["Pink","#a91367"],["Grün","#08714d"],["Orange","#a8400c"]];
let ink=COLORS[0][1];
for(const [name,color] of COLORS){
  const button=document.createElement("button");
  button.type="button";button.className="swatch";button.style.setProperty("--ink",color);
  button.setAttribute("aria-label",name);button.title=name;
  button.setAttribute("aria-pressed",String(ink===color));
  button.addEventListener("click",()=>{
    ink=color;
    $("palette").querySelectorAll(".swatch").forEach(s=>s.setAttribute("aria-pressed",String(s===button)));
  });
  $("palette").append(button);
}
function classify(canvas){
  const pix=canvas.getContext("2d").getImageData(0,0,SIZE,SIZE).data;
  let left=SIZE, top=SIZE, right=-1, bottom=-1;
  for(let y=0;y<SIZE;y++)for(let x=0;x<SIZE;x++){
    if(pix[(y*SIZE+x)*4+3]<38)continue;
    left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);
  }
  const w=right-left+1,h=bottom-top+1;
  if(Math.max(w,h)<31)return null;
  let k=20/Math.max(w,h);
  const c=document.createElement("canvas");c.width=c.height=28;
  const g=c.getContext("2d",{willReadFrequently:true});
  g.drawImage(canvas,left,top,w,h,(28-w*k)/2,(28-h*k)/2,w*k,h*k);
  const d=g.getImageData(0,0,28,28).data;let sx=0,sy=0,m=0;
  for(let i=0;i<784;i++){const a=d[4*i+3];m+=a;sx+=(i%28)*a;sy+=Math.floor(i/28)*a;}
  if(!m)return null;
  g.clearRect(0,0,28,28);
  g.drawImage(canvas,left,top,w,h,(28-w*k)/2+13.5-sx/m,(28-h*k)/2+13.5-sy/m,w*k,h*k);
  const z=g.getImageData(0,0,28,28).data;
  const model=globalThis.digitModel;
  if(!model)return null;
  let v=Float32Array.from({length:784},(_,i)=>z[4*i+3]/255);
  for(let layer=0;layer<model.w.length;layer++){
    const weight=model.w[layer], bias=model.b[layer], next=new Float32Array(bias.length);
    for(let i=0;i<next.length;i++){
      let total=bias[i], offset=i*v.length;
      for(let j=0;j<v.length;j++)total+=v[j]*weight[offset+j];
      next[i]=layer===0?Math.max(0,total):total;
    }
    v=next;
  }
  let best=0;
  for(let i=1;i<10;i++)if(v[i]>v[best])best=i;
  const confidence=1/v.reduce((s,n)=>s+Math.exp(n-v[best]),0);
  return {digit:best,confidence};
}
function buildPad(i){
  const outer=document.createElement("div");outer.className="pad";
  const board=document.createElement("div");board.className="board";board.dataset.label=i===0?"Hier malen":"Falls nötig";
  const canvas=document.createElement("canvas");
  canvas.width=canvas.height=SIZE;canvas.setAttribute("aria-label","Zeichenfeld "+(i+1));canvas.setAttribute("role","img");
  const ctx=canvas.getContext("2d",{willReadFrequently:true});ctx.lineWidth=20;ctx.lineCap=ctx.lineJoin="round";
  const caption=document.createElement("select");caption.className="caption";caption.setAttribute("aria-label","Ziffer "+(i+1)+" auswählen oder korrigieren");
  const option=new Option("Leer","");caption.add(option);
  for(let n=0;n<10;n++)caption.add(new Option(String(n),String(n)));
  const controls=document.createElement("div");controls.className="pad-tools";
  function tool(label,name,handler){
    const button=document.createElement("button");button.type="button";button.textContent=label;
    button.setAttribute("aria-label",name);button.title=name;button.addEventListener("click",handler);controls.append(button);
    return button;
  }
  const back=tool("↶","Letzten Strich in Feld "+(i+1)+" rückgängig machen",()=>{
    if(pointer!==null||locked||!strokes.length)return;
    strokes.pop();repaint();readDigit();message("");
  });
  const remove=tool("Löschen","Feld "+(i+1)+" löschen",()=>{clear();message("");});
  board.append(canvas);outer.append(board,caption,controls);pads.append(outer);
  let pointer=null,strokes=[],locked=false;
  function point(e){const r=canvas.getBoundingClientRect();return [(e.clientX-r.left)*SIZE/r.width,(e.clientY-r.top)*SIZE/r.height];}
  function line(a,b){ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.stroke();}
  function dot(p){ctx.beginPath();ctx.arc(...p,10,0,Math.PI*2);ctx.fill();}
  function inkColor(color){ctx.strokeStyle=ctx.fillStyle=color;}
  function repaint(){
    ctx.clearRect(0,0,SIZE,SIZE);
    for(const {color,points} of strokes){
      inkColor(color);dot(points[0]);
      for(let j=1;j<points.length;j++)line(points[j-1],points[j]);
    }
    board.classList.toggle("ink",strokes.length>0);
  }
  function extend(to){
    const stroke=strokes.at(-1),from=stroke.points.at(-1);
    inkColor(stroke.color);line(from,to);stroke.points.push(to);
  }
  function sync(){
    caption.disabled=locked;back.disabled=locked||!strokes.length||pointer!==null;
    remove.disabled=locked||(!strokes.length&&!caption.value);
  }
  function readDigit(){
    const detected=strokes.length?classify(canvas):null;
    caption.value=detected?String(detected.digit):"";
    option.text=!detected&&strokes.length?"Nicht erkannt":"Leer";
    caption.title=detected&&detected.confidence<.62?"Bitte prüfe, ob die Ziffer stimmt.":"";
    sync();
  }
  canvas.addEventListener("pointerdown",e=>{
    if(phase!=="draw"||pointer!==null||e.button!==0)return;
    pointer=e.pointerId;canvas.setPointerCapture(pointer);
    const start=point(e);strokes.push({color:ink,points:[start]});inkColor(ink);dot(start);
    board.classList.add("ink");message("");sync();
  });
  canvas.addEventListener("pointermove",e=>{
    if(pointer!==e.pointerId)return;
    const points=e.getCoalescedEvents?.()||[];
    for(const ev of points.length?points:[e])extend(point(ev));
  });
  function close(e){
    if(pointer!==e.pointerId)return;
    if(e.type==="pointerup")extend(point(e));pointer=null;readDigit();
  }
  for(const name of ["pointerup","pointercancel","lostpointercapture"])canvas.addEventListener(name,close);
  caption.addEventListener("change",()=>{if(caption.value==="")clear();else sync();message("");});
  function clear(){
    const active=pointer;pointer=null;
    if(active!==null&&canvas.hasPointerCapture(active))canvas.releasePointerCapture(active);
    strokes=[];repaint();readDigit();
  }
  sync();
  return {clear,selected:()=>caption.value,unreadable:()=>pointer!==null||(strokes.length>0&&!caption.value),
    disable:v=>{locked=v;sync();},visible:v=>{outer.hidden=!v;}};
}
const fields=[0,1,2].map(buildPad);
let activeFields=fields.slice(0,2);
function message(content,tone=""){
  feedback.textContent=content;feedback.className="feedback "+tone;
}
function drawProgress(){
  progress.replaceChildren(...round.map((_,n)=>{
    const bar=document.createElement("span");
    if(log[n])bar.className=log[n].right?"correct":"wrong";
    else if(n===index)bar.className="current";
    return bar;
  }));
}
function showTask(){
  const [a,b,op]=round[index];
  $("equation").replaceChildren(document.createTextNode(a+" "+op+" "+b+" = "),Object.assign(document.createElement("b"),{textContent:"?"}));
  $("counter").textContent="Aufgabe "+(index+1)+" von "+TOTAL;
  phase="draw";fields.forEach(f=>{f.clear();f.disable(false);});message("");
  $("submit").textContent="Prüfen";$("clear").disabled=false;drawProgress();
}
let playerName=null, rankedId=null, isTimed=false, starting=false, startedAt=0, finalMs=null, timerFrame=0, boardQuery=0, roundSerial=0, rankSave=null;
const formatTime=ms=>{
  const n=Math.max(0,Math.floor(ms)), m=Math.floor(n/60000), sec=String(Math.floor(n/1000)%60).padStart(2,"0");
  return m+":"+sec+","+String(n%1000).padStart(3,"0");
};
const pages=location.origin==="https://lost2004i.github.io";
const transferMode=!pages&&new URLSearchParams(location.search).get("github")==="1";
const apiBase=pages?"https://kritzel-mathe.lost2004i.chatgpt.site/api/":"./api/";
const tokenKey="kritzel-mathe-pages-profile";
let pagesToken=null;
if(pages){try{pagesToken=localStorage.getItem(tokenKey);}catch{}}
function savePagesToken(token){
  if(!pages||!token)return;
  pagesToken=token;try{localStorage.setItem(tokenKey,token);}catch{}
}
async function api(path,data){
  const headers={};
  if(pagesToken)headers.Authorization="Bearer "+pagesToken;
  if(data!==undefined)headers["content-type"]="application/json";
  const res=await fetch(apiBase+path,{cache:"no-store",headers,
    ...(pages?{credentials:"omit"}:{}),
    ...(data===undefined?{}:{method:"POST",body:JSON.stringify(data)})});
  let result;
  try{result=await res.json();}catch{throw Error("Die Rangliste ist gerade nicht erreichbar.");}
  if(!res.ok)throw Error(result.error||"Die Rangliste ist gerade nicht erreichbar.");
  return result;
}
function showPlayer(name){
  playerName=name;$("name-form").hidden=!!name;$("profile-name").hidden=!name;
  $("profile-name").textContent=name?"✓ Gespeichert als "+name:"";
  $("transfer-link").hidden=!pages||!!name;
  $("transfer").hidden=!transferMode||!name;
  if(transferMode&&!name)$("profile-status").textContent="Kein bestehendes Profil in diesem Browser gefunden.";
}
async function loadPlayer(){
  try{
    if(pages){
      const params=new URLSearchParams(location.hash.slice(1)),code=params.get("profil");
      if(code){
        history.replaceState(null,"",location.pathname+location.search);
        try{const x=await api("github-exchange",{code});savePagesToken(x.token);}
        catch(err){$("profile-status").textContent=err.message;}
      }
    }
    showPlayer((await api("me")).name);
  }catch{/* Spielen ohne Rangliste bleibt möglich. */}
}
$("transfer").addEventListener("click",async()=>{
  $("transfer").disabled=true;
  try{
    const x=await api("github-link",{});
    location.assign("https://lost2004i.github.io/#profil="+encodeURIComponent(x.code));
  }catch(err){$("profile-status").textContent=err.message;$("transfer").disabled=false;}
});
$("name-form").addEventListener("submit",async e=>{
  e.preventDefault(); const input=$("nickname"), button=e.submitter;
  if(button)button.disabled=true;$("profile-status").textContent="";
  try{const x=await api("name",{name:input.value});savePagesToken(x.token);showPlayer(x.name);}
  catch(err){$("profile-status").textContent=err.message;}
  finally{if(button)button.disabled=false;}
});
async function loadBoard(){
  const q=++boardQuery,mode=$("mode"),level=$("level");
  $("board-category").textContent=mode.selectedOptions[0].textContent+" · "+level.selectedOptions[0].textContent;
  $("board-list").replaceChildren();$("board-status").textContent="Rangliste wird geladen …";
  try{
    const {entries}=await api("board?"+new URLSearchParams({mode:mode.value,level:level.value}));
    if(q!==boardQuery)return;
    for(const entry of entries){
      const row=document.createElement("li"), inner=document.createElement("div"), name=document.createElement("span"), time=document.createElement("time");
      name.textContent=entry.name;time.textContent=formatTime(entry.ms);inner.append(name,time);row.append(inner);$("board-list").append(row);
    }
    $("board-status").textContent=entries.length?"":"Noch keine Bestzeiten in dieser Kategorie.";
  }catch(err){if(q===boardQuery)$("board-status").textContent=err.message;}
}
function tick(){
  if(!isTimed||finalMs!==null||phase==="menu")return;
  $("timer").textContent=formatTime(performance.now()-startedAt);
  timerFrame=requestAnimationFrame(tick);
}
async function start(){
  if(starting)return;
  starting=true;
  const mode=$("mode").value,level=$("level").value;
  isTimed=$("timed").checked;rankedId=null;
  $("start").disabled=true;$("restart").disabled=true;$("back-menu").disabled=true;
  $("mode").disabled=$("level").disabled=$("timed").disabled=true;
  $("start-status").textContent="";
  let tasks;
  try{
    if(isTimed&&playerName){
      $("start-status").textContent="Ranglistenrunde wird vorbereitet …";
      try{const r=await api("start",{mode,level});rankedId=r.id;tasks=r.questions;}
      catch(err){$("start-status").textContent=err.message+" Ohne Timer kannst du trotzdem spielen.";phase="menu";$("game").hidden=true;$("menu").hidden=false;return;}
    }
    activeFields=fields.slice(0,LEVELS[level].digits);fields.forEach((f,i)=>f.visible(i<activeFields.length));
    pads.classList.toggle("three",activeFields.length===3);
    ++roundSerial;index=score=0;log=[];rankSave=null;finalMs=null;round=tasks||newRound(mode,level);
    $("score").textContent=0;$("menu").hidden=true;$("game").hidden=false;
    $("finish").hidden=true;$("play").hidden=false;$("timer").hidden=!isTimed;
    $("timer").textContent="0:00,000";showTask();
    $("equation").tabIndex=-1;$("equation").focus({preventScroll:true});
    startedAt=performance.now();cancelAnimationFrame(timerFrame);tick();
  }finally{
    starting=false;$("start").disabled=$("restart").disabled=$("back-menu").disabled=false;
    $("mode").disabled=$("level").disabled=$("timed").disabled=false;
  }
}
function goMenu(){
  if(starting)return;
  if((phase==="draw"||phase==="review")&&index<TOTAL-1&&(log.length||fields.some(f=>f.selected()))&&!window.confirm("Diese Runde beenden und ins Startmenü zurückkehren?"))return;
  ++roundSerial;phase="menu";cancelAnimationFrame(timerFrame);$("game").hidden=true;$("menu").hidden=false;
  $("start-status").textContent="";loadBoard();$("mode").focus();
}
function stopTime(){
  if(!isTimed)return;
  finalMs=performance.now()-startedAt;cancelAnimationFrame(timerFrame);
  $("timer").textContent=formatTime(finalMs);
  if(rankedId&&score===TOTAL){
    rankSave=api("finish",{id:rankedId,answers:log.map(row=>Number(row.value))}).then(data=>({data}),err=>({error:err.message}));
  }
}
async function end(){
  phase="finish";$("play").hidden=true;$("finish").hidden=false;$("counter").textContent="10 von 10 geschafft";
  $("result").textContent=score+" von "+TOTAL+" richtig.";
  $("time-result").hidden=!isTimed;$("rank-result").hidden=!isTimed;
  $("time-result").textContent=isTimed?"Deine Zeit: "+formatTime(finalMs):"";
  $("rank-result").textContent=!isTimed?"":score!==TOTAL?"Für die Rangliste brauchst du 10 richtige Antworten.":!rankedId?"Diese Zeit ist nur für dich. Mit gespeichertem Namen spielst du um einen Ranglisteneintrag.":"Ranglistenzeit wird geprüft …";
  $("answers").replaceChildren(...round.map(([a,b,op,n],i)=>{
    const li=document.createElement("li");li.textContent=a+" "+op+" "+b+" = "+n+(log[i].right?" ✓":" · Deine Antwort: "+log[i].value);return li;
  }));
  $("review").open=false;$("restart").focus();
  if(rankSave){
    const stamp=roundSerial,{data,error}=await rankSave;
    if(stamp!==roundSerial)return;
    $("rank-result").textContent=error||("Offizielle Zeit: "+formatTime(data.ms)+(data.best?" · Neue Bestzeit!":" · Deine bisherige Bestzeit bleibt stehen."));
  }
}
function submit(){
  if(phase==="review"){
    index++;if(index===TOTAL){end();return;}
    showTask();$("equation").tabIndex=-1;$("equation").focus({preventScroll:true});return;
  }
  if(phase!=="draw")return;
  if(activeFields.some(f=>f.unreadable())){
    message("Eine Ziffer ist nicht eindeutig. Male sie neu oder wähle sie unten aus.","bad");return;
  }
  const digits=activeFields.map(f=>f.selected());
  const shown=digits.join("");
  if(!shown){message("Male erst eine Ziffer.","bad");return;}
  if(digits.slice(0,digits.findLastIndex(Boolean)).includes("")){message("Beginne links und lass kein Feld dazwischen frei.","bad");return;}
  const correct=round[index][3],right=Number(shown)===correct;
  log.push({right,value:shown});score+=Number(right);if(index===TOTAL-1)stopTime();$("score").textContent=score;drawProgress();
  message(right?"Richtig! +1 Punkt":"Diesmal nicht. Die Lösung ist "+correct+".",right?"good":"bad");
  phase="review";fields.forEach(f=>f.disable(true));$("clear").disabled=true;
  $("submit").textContent=index===TOTAL-1?"Ergebnis":"Weiter";
}
$("submit").addEventListener("click",submit);
$("clear").addEventListener("click",()=>{fields.forEach(f=>f.clear());message("");});
$("restart").addEventListener("click",start);
$("start").addEventListener("click",start);
$("back-menu").addEventListener("click",goMenu);
$("mode").addEventListener("change",loadBoard);
$("level").addEventListener("change",loadBoard);
loadPlayer();loadBoard();
