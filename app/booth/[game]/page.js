"use client";
import {useEffect,useState} from "react";
import {useParams} from "next/navigation";
import {GAMES} from "@/lib/shared";
import {GAME_HERO,CHAR} from "@/lib/chars";
import Char from "@/components/Char";
export default function BoothPage(){
const params=useParams();const gameId=Number(params.game);const game=GAMES.find(g=>g.id===gameId);
const hasGame=gameId>=2&&gameId<=4;
const [pin,setPin]=useState("");const [authed,setAuthed]=useState(false);const [playerId,setPlayerId]=useState("");
const [score,setScore]=useState(null);const [msg,setMsg]=useState(null);const [online,setOnline]=useState(true);
const [current,setCurrent]=useState(null);const [busy,setBusy]=useState(false);const [view,setView]=useState("game");
useEffect(()=>{if(!authed||view!=="manual")return;const t=setInterval(checkPlayer,2500);return()=>clearInterval(t);},[authed,playerId,view]);
function injectBridge(e){try{const d=e.currentTarget.contentDocument;const w=e.currentTarget.contentWindow;if(!d||!d.body||w.__hccLoaded)return;const s=d.createElement("script");s.src="/games/bridge.js?v=2";s.setAttribute("data-game",String(gameId));d.body.appendChild(s);}catch{}}
async function verify(){setMsg(null);const res=await fetch("/api/booth/verify",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({game:gameId,pin})});const data=await res.json();if(res.ok){try{sessionStorage.setItem("hcc_pin",pin);}catch{}setAuthed(true);}else setMsg({type:"bad",text:data.error||"PIN 인증 실패"});}
async function checkPlayer(){if(!playerId.trim())return setCurrent(null);try{const res=await fetch(`/api/booth/player?game=${gameId}&pin=${encodeURIComponent(pin)}&playerId=${encodeURIComponent(playerId.trim())}`);const data=await res.json();setOnline(res.ok);setCurrent(res.ok?data:null);if(!res.ok)setMsg({type:"warn",text:data.error||"참가자를 찾을 수 없습니다."});}catch{setOnline(false);}}
async function save(){if(score===null)return setMsg({type:"bad",text:"점수를 선택하세요."});if(!current)return setMsg({type:"bad",text:"참가 번호를 먼저 확인하세요."});
const text=`${current.id} · ${game.code} · ${score}점 저장`;
if(current.score!==null&&!confirm(`이미 입력된 점수(${current.score}점)를 ${score}점으로 수정할까요?\n\n${text}`))return;
setBusy(true);try{const res=await fetch("/api/score",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({game:gameId,pin,playerId:playerId.trim(),score})});const data=await res.json();if(!res.ok)throw new Error(data.error);setMsg({type:"ok",text:`SCORE CONFIRMED · ${text}`});await checkPlayer();}catch(e){setMsg({type:"bad",text:`저장 실패: ${e.message}. 네트워크 확인 후 다시 시도하세요.`});}finally{setBusy(false);}}
if(!game)return<main className="container"><div className="card">잘못된 게임 번호입니다.</div></main>;
return(<main className="container">
<div className="brand"><div className="logo">🧪</div><div><h1>HELL’S CHEMISTRY CASINO</h1><p>BOOTH TERMINAL {String(gameId).padStart(2,"0")}</p></div></div>
<div className="mission"><Char src={GAME_HERO(gameId)} size={92} className="bob"/><div><strong>{game.code} · {game.name}</strong><p>이 구역의 악마를 쓰러뜨린 참가자의 점수를 입력하세요.</p></div></div>
{!authed?(<section className="card"><h2>부스 담당자 인증</h2><p className="small">PIN은 서버에서 검증됩니다.</p>
<input inputMode="numeric" placeholder="부스 PIN" value={pin} onChange={e=>setPin(e.target.value)}/>
<button className="evil" style={{width:"100%",marginTop:10}} onClick={verify}>부스 입장</button>
{msg&&<div className={`notice ${msg.type}`} style={{marginTop:10}}>{msg.text}</div>}</section>):(
<><div className="statusbar"><span className={`badge ${online?"ok":"bad"}`}>{online?"🟢 SYSTEM ONLINE":"🔴 연결 끊김"}</span><span>{game.code} · {game.name}</span></div>
{hasGame&&(<div className="grid grid-2" style={{marginBottom:10}}><button className={view==="game"?"evil":"secondary"} onClick={()=>setView("game")}>🎮 게임 실행</button><button className={view==="manual"?"evil":"secondary"} onClick={()=>setView("manual")}>✍️ 수동 점수 입력</button></div>)}
{hasGame&&view==="game"&&(<iframe src={`/games/${gameId}.html`} onLoad={injectBridge} title={game.name} allow="fullscreen" style={{width:"100%",height:"calc(100vh - 230px)",minHeight:560,border:0,borderRadius:16,background:"#111"}}/>)}
{(!hasGame||view==="manual")&&(<section className="card"><h2>PLAYER ID</h2><input placeholder="예: 001" value={playerId} onChange={e=>{setPlayerId(e.target.value);setMsg(null);}}/>
<button className="ghost" style={{width:"100%",marginTop:10}} onClick={checkPlayer}>참가자 확인</button>
{current&&(<div className="card" style={{marginTop:10,background:"var(--sky)"}}><div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}><strong style={{fontSize:18}}>참가번호 {current.id}</strong><span className="badge">{current.score===null?"미입력":`현재 ${current.score}점`}</span></div><p className="small">다른 게임 점수는 변경되지 않으며, 이 화면에서는 {game.code}만 저장할 수 있습니다.</p></div>)}
<div className="grid" style={{gridTemplateColumns:"repeat(3,1fr)",marginTop:12}}>{[0,1,2].map(n=>(<button key={n} className={`scoreBtn ${score===n?"selected":""}`} onClick={()=>setScore(n)}>{n}점</button>))}</div>
<button className="evil" style={{width:"100%",marginTop:10}} disabled={busy} onClick={save}>{busy?"저장 중...":"점수 저장"}</button>
{msg&&<div className={`notice ${msg.type}`} style={{marginTop:10,display:"flex",alignItems:"center",gap:10}}>{msg.type==="ok"&&<Char src={CHAR("chii-heart")} size={44}/>}{msg.type==="bad"&&<Char src={CHAR("chii-cry")} size={44}/>}<span>{msg.text}</span></div>}</section>)}</>)}
</main>);}
