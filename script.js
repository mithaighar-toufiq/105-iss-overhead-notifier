
"use strict";
// SIMULATED orbit model: ISS-like inclination, ~92.8 min period. Not real ephemeris data.
var KEY="tousi105",state=load(),passes=[],timer=null;
function load(){try{var s=JSON.parse(localStorage.getItem(KEY));if(s)return s}catch(e){}return{lat:null,lon:null,lead:10,log:[]}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(state))}catch(e){}}
function $(id){return document.getElementById(id)}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function issPos(t){ // t = ms epoch -> simulated sub-point
 var period=92.8*60*1000,phase=(t%period)/period*Math.PI*2;
 var lat=51.6*Math.sin(phase);
 var lon=((t/(24*3600*1000)*360+phase*180/Math.PI*1.0)%360+540)%360-180;
 return{lat:lat,lon:lon};
}
function angDist(a,b,c,d){var r=Math.PI/180;var x=Math.sin(a*r)*Math.sin(c*r)+Math.cos(a*r)*Math.cos(c*r)*Math.cos((b-d)*r);return Math.acos(Math.max(-1,Math.min(1,x)))/r}
function predict(lat,lon){
 var now=Date.now(),found=[],inPass=false,start=null,best=999;
 for(var m=0;m<24*60;m+=2){var t=now+m*60000,p=issPos(t),d=angDist(lat,lon,p.lat,p.lon);
  if(d<25&&!inPass){inPass=true;start=t;best=d}
  if(inPass){best=Math.min(best,d);if(d>=25){found.push({start:start,end:t,closest:best});inPass=false;if(found.length>=6)break}}}
 return found;
}
function fmt(ms){var s=Math.max(0,Math.floor(ms/1000)),h=Math.floor(s/3600),m=Math.floor(s%3600/60),ss=s%60;
 return (h<10?"0":"")+h+":"+(m<10?"0":"")+m+":"+(ss<10?"0":"")+ss}
function drawMap(){
 var c=$("map");if(!c||!c.getContext)return;var ctx=c.getContext("2d");if(!ctx)return;
 ctx.clearRect(0,0,c.width,c.height);
 ctx.strokeStyle="#22336b";for(var i=1;i<6;i++){ctx.beginPath();ctx.moveTo(i*c.width/6,0);ctx.lineTo(i*c.width/6,c.height);ctx.stroke();
  ctx.beginPath();ctx.moveTo(0,i*c.height/6);ctx.lineTo(c.width,i*c.height/6);ctx.stroke()}
 function xy(lat,lon){return[(lon+180)/360*c.width,(90-lat)/180*c.height]}
 ctx.strokeStyle="#2b4acb";ctx.lineWidth=2;ctx.beginPath();
 var now=Date.now();
 for(var m=0;m<=93;m+=3){var p=issPos(now+m*60000),pt=xy(p.lat,p.lon);m?ctx.lineTo(pt[0],pt[1]):ctx.moveTo(pt[0],pt[1])}
 ctx.stroke();
 var cur=issPos(now),cp=xy(cur.lat,cur.lon);
 ctx.fillStyle="#ffd34d";ctx.beginPath();ctx.arc(cp[0],cp[1],5,0,7);ctx.fill();
 ctx.fillText("ISS (sim)",cp[0]+8,cp[1]-6);
 if(state.lat!=null){var up=xy(state.lat,state.lon);ctx.fillStyle="#7be2a8";ctx.beginPath();ctx.arc(up[0],up[1],5,0,7);ctx.fill();ctx.fillText("You",up[0]+8,up[1]+12)}
}
function renderLog(){
 $("log").innerHTML=state.log.length?state.log.slice().reverse().map(function(x){return '<div class="log">'+esc(x)+"</div>"}).join("")
  :'<p class="empty">No notifications yet. They appear here when a simulated pass enters your lead window.</p>';
}
function renderPasses(){
 $("passes").innerHTML=passes.length?passes.map(function(p,i){
  var elev=Math.max(5,Math.round(90-p.closest*2.6));
  return '<div class="pass"><b>Pass '+(i+1)+"</b> — "+new Date(p.start).toLocaleString()+"<br>Duration ~"+Math.round((p.end-p.start)/60000)+" min · max elevation ~"+elev+"° (simulated)</div>"}).join("")
  :'<p class="empty">No simulated passes within ~25° in the next 24 h for this location. Try another location.</p>';
}
function tick(){
 drawMap();
 var now=Date.now(),next=null;
 for(var i=0;i<passes.length;i++)if(passes[i].end>now){next=passes[i];break}
 if(!next){$("countdown").textContent="--:--:--";return}
 if(now<next.start){$("countdown").textContent=fmt(next.start-now);$("nextInfo").textContent="until next simulated pass over your location"}
 else{$("countdown").textContent="OVERHEAD";$("nextInfo").textContent="Simulated pass in progress — ends in "+fmt(next.end-now)}
 var leadMs=(state.lead||0)*60000,stamp="pass-"+next.start;
 if(next.start-now<=leadMs&&next.end>now&&state.log.join("|").indexOf(stamp)===-1){
  state.log.push(stamp+" · Simulated alert: ISS pass at "+new Date(next.start).toLocaleTimeString()+" — look up! (demo notification, nothing was sent)");
  state.log=state.log.slice(-15);save();renderLog();
 }
}
function run(){
 var lat=parseFloat($("lat").value),lon=parseFloat($("lon").value),lead=parseFloat($("lead").value);
 if(isNaN(lat)||lat<-90||lat>90){$("err").textContent="Latitude must be a number between -90 and 90.";return}
 if(isNaN(lon)||lon<-180||lon>180){$("err").textContent="Longitude must be a number between -180 and 180.";return}
 if(isNaN(lead)||lead<0||lead>120){$("err").textContent="Lead time must be between 0 and 120 minutes.";return}
 $("err").innerHTML='<span class="ok">Prediction updated (simulation).</span>';
 state.lat=lat;state.lon=lon;state.lead=lead;save();
 passes=predict(lat,lon);renderPasses();tick();
 if(timer)clearInterval(timer);timer=setInterval(tick,1000);
}
$("city").addEventListener("change",function(){var v=$("city").value;if(!v)return;var p=v.split(",");$("lat").value=p[0];$("lon").value=p[1]});
$("calcBtn").addEventListener("click",run);
$("clearBtn").addEventListener("click",function(){state={lat:null,lon:null,lead:10,log:[]};passes=[];save();renderLog();renderPasses();$("countdown").textContent="--:--:--";drawMap()});
if(state.lat!=null){$("lat").value=state.lat;$("lon").value=state.lon;$("lead").value=state.lead;passes=predict(state.lat,state.lon);renderPasses();timer=setInterval(tick,1000)}
renderLog();drawMap();tick();
