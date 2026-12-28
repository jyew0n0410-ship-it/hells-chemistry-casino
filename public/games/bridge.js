(function(){
"use strict";
var s=document.currentScript,G=Number(s&&s.getAttribute("data-game"));
if(!G||window.__hccLoaded)return;
window.__hccLoaded=true;
var PAIR=G===2;
var DET={
2:function(){var r=document.getElementById("results");if(!r||r.hidden)return null;var m=(document.getElementById("resultTotal").textContent||"").match(/(\d)/);return m?+m[1]:null;},
3:function(){var r=document.getElementById("result");if(!r||!r.classList.contains("active"))return null;var m=(document.getElementById("finalScore").textContent||"").match(/(\d)/);return m?+m[1]:null;},
4:function(){var o=document.getElementById("overlay");if(!o||!o.classList.contains("show"))return null;var m=(document.getElementById("resultScore").textContent||"").match(/(\d)/);return m?+m[1]:null;}
}[G];
var box=document.createElement("div");
box.style.cssText="position:fixed;left:0;right:0;bottom:0;z-index:99999;background:#2a0f1c;color:#fff;padding:10px 12px;font:14px system-ui,'Noto Sans KR',sans-serif;box-shadow:0 -6px 20px #0008;border-top:3px solid #b4183a;display:none";
box.innerHTML='<div style="max-width:760px;margin:0 auto;display:flex;flex-wrap:wrap;gap:8px;align-items:center">'
+'<strong id="hcc-title" style="flex:1 1 100%"></strong>'
+'<input id="hcc-pin" type="password" inputmode="numeric" placeholder="부스 PIN" style="flex:1 1 90px;min-width:90px;padding:10px;border-radius:10px;border:0;font-size:16px">'
+'<input id="hcc-a" placeholder="참가번호'+(PAIR?' 1':'')+'" style="flex:1 1 90px;min-width:90px;padding:10px;border-radius:10px;border:0;font-size:16px">'
+(PAIR?'<input id="hcc-b" placeholder="참가번호 2" style="flex:1 1 90px;min-width:90px;padding:10px;border-radius:10px;border:0;font-size:16px">':'')
+'<button id="hcc-send" style="flex:1 1 120px;padding:11px;border:0;border-radius:10px;background:#f43f5e;color:#fff;font-weight:800;font-size:16px">점수 저장</button>'
+'<div id="hcc-msg" style="flex:1 1 100%;font-weight:700;min-height:18px"></div></div>';
document.body.appendChild(box);
var $=function(id){return document.getElementById(id);};
var score=null,sent=false,busy=false;
$("hcc-pin").value=sessionStorage.getItem("hcc_pin")||"";
function msg(t,ok){var m=$("hcc-msg");m.textContent=t;m.style.color=ok===true?"#86efac":ok===false?"#fda4af":"#fff";}
function api(url,opt){return fetch(url,opt).then(function(r){return r.json().then(function(d){if(!r.ok)throw new Error(d.error||"요청 실패");return d;});});}
function check(pin,id){return api("/api/booth/player?game="+G+"&pin="+encodeURIComponent(pin)+"&playerId="+encodeURIComponent(id));}
async function send(){
if(busy||sent||score===null)return;
var pin=$("hcc-pin").value.trim(),ids=[$("hcc-a").value.trim()];
if(PAIR)ids.push($("hcc-b").value.trim());
if(!pin)return msg("부스 PIN을 입력하세요.",false);
if(ids.some(function(x){return !x;}))return msg(PAIR?"참가번호 2명을 모두 입력하세요.":"참가번호를 입력하세요.",false);
if(PAIR&&ids[0]===ids[1])return msg("서로 다른 참가번호를 입력하세요.",false);
busy=true;$("hcc-send").disabled=true;msg("확인 중...");
try{
var info=[];for(var i=0;i<ids.length;i++)info.push(await check(pin,ids[i]));
var over=info.filter(function(x){return x.score!==null&&x.score!==undefined;});
if(over.length&&!confirm("이미 입력된 점수가 있습니다("+over.map(function(x){return x.id+": "+x.score+"점";}).join(", ")+"). "+score+"점으로 덮어쓸까요?")){msg("취소했습니다.");return;}
sessionStorage.setItem("hcc_pin",pin);
if(PAIR)await api("/api/score/pair",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({game:G,pin:pin,playerIds:ids,score:score})});
else await api("/api/score",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({game:G,pin:pin,playerId:ids[0],score:score})});
sent=true;msg("저장 완료 · "+ids.join(", ")+" · "+score+"점",true);$("hcc-send").textContent="저장됨";
}catch(e){msg("저장 실패: "+e.message+" (다시 시도하세요)",false);}
finally{busy=false;if(!sent)$("hcc-send").disabled=false;}
}
$("hcc-send").addEventListener("click",send);
setInterval(function(){
var v=DET();
if(v===null){if(score!==null){score=null;sent=false;$("hcc-a").value="";if(PAIR)$("hcc-b").value="";$("hcc-send").textContent="점수 저장";$("hcc-send").disabled=false;msg("");}box.style.display="none";return;}
if(score!==v){score=v;sent=false;$("hcc-send").textContent="점수 저장";$("hcc-send").disabled=false;msg("");}
$("hcc-title").textContent="GAME 0"+G+" 결과 "+score+"점 → 서버 저장"+(PAIR?" (두 명 모두 같은 점수)":"");
box.style.display="block";
},400);
})();
