"use client";
import {useEffect,useState} from "react";
import {useParams} from "next/navigation";
import {GAMES,gradeOf,playerStatus} from "@/lib/shared";

function DevilMascot({size=84}){
return(
<svg className="devil-mascot" style={{width:size,height:size}} viewBox="0 0 140 140" aria-label="귀여운 악마 실험복 캐릭터">
<ellipse cx="70" cy="130" rx="34" ry="7" fill="#dbeafe"/>
<path d="M104 96 Q128 90 122 70 Q118 62 112 68" stroke="#ef4444" strokeWidth="5" fill="none" strokeLinecap="round"/>
<path d="M108 64 L118 60 L116 72 Z" fill="#ef4444"/>
<rect x="42" y="72" width="56" height="52" rx="20" fill="#ffffff" stroke="#10254d" strokeWidth="3.5"/>
<rect x="62" y="72" width="16" height="52" fill="#1d4ed8" opacity=".15"/>
<circle cx="70" cy="98" r="4" fill="#1d4ed8"/>
<rect x="28" y="88" width="18" height="26" rx="9" fill="#ffffff" stroke="#10254d" strokeWidth="3"/>
<rect x="94" y="88" width="18" height="26" rx="9" fill="#ffffff" stroke="#10254d" strokeWidth="3"/>
<path d="M44 30 Q30 4 54 12 Q62 18 58 34 Z" fill="#ef4444" stroke="#b91c1c" strokeWidth="2"/>
<path d="M96 30 Q110 4 86 12 Q78 18 82 34 Z" fill="#ef4444" stroke="#b91c1c" strokeWidth="2"/>
<circle cx="70" cy="52" r="36" fill="#2563eb" stroke="#10254d" strokeWidth="3.5"/>
<ellipse cx="56" cy="50" rx="10" ry="12" fill="#fff"/>
<ellipse cx="84" cy="50" rx="10" ry="12" fill="#fff"/>
<circle cx="58" cy="53" r="6" fill="#10254d"/>
<circle cx="82" cy="53" r="6" fill="#10254d"/>
<circle cx="60" cy="50" r="2.4" fill="#fff"/>
<circle cx="84" cy="50" r="2.4" fill="#fff"/>
<circle cx="56" cy="56" r="1.2" fill="#fff"/>
<circle cx="80" cy="56" r="1.2" fill="#fff"/>
<ellipse cx="44" cy="64" rx="6" ry="4" fill="#fca5a5" opacity=".85"/>
<ellipse cx="96" cy="64" rx="6" ry="4" fill="#fca5a5" opacity=".85"/>
<path d="M60 68 Q70 78 80 68 Z" fill="#10254d"/>
<path d="M63 68 L66 74 L69 68 Z" fill="#fff"/>
<path d="M71 68 L74 74 L77 68 Z" fill="#fff"/>
<g transform="translate(102 82) rotate(12)">
<path d="M-6 0 L-6 -10 L6 -10 L6 0 L12 14 Q13 18 9 18 L-9 18 Q-13 18 -12 14 Z" fill="#93c5fd" stroke="#10254d" strokeWidth="2.5" strokeLinejoin="round"/>
<path d="M-9 10 L9 10 L11 14 Q12 16 9 16 L-9 16 Q-12 16 -11 14 Z" fill="#ef4444" opacity=".85"/>
<circle cx="2" cy="-16" r="2.4" fill="#fff" stroke="#10254d" strokeWidth="1.5"/>
</g>
</svg>);
}

export default function PlayerPage(){
const {id,token}=useParams();const [data,setData]=useState(null);const [error,setError]=useState("");
const [online,setOnline]=useState(true);const [updated,setUpdated]=useState("");
async function load(){try{const res=await fetch(`/api/player/${encodeURIComponent(id)}?token=${encodeURIComponent(token)}`);const json=await res.json();if(!res.ok){setError(json.error||"접근할 수 없습니다.");setOnline(false);return;}setData(json);setError("");setOnline(true);setUpdated(new Date().toLocaleTimeString("ko-KR"));}catch{setOnline(false);}}
useEffect(()=>{load();const t=setInterval(load,2000);return()=>clearInterval(t);},[id,token]);
if(error)return<main className="container"><div className="card"><h2>접근 제한</h2><p>{error}</p><p className="small">운영자에게 QR ACCESS PASS를 다시 요청하세요.</p></div></main>;
if(!data)return<main className="container"><div className="card">불러오는 중...</div></main>;
const entered=data.scores.filter(s=>s!==null).length;const complete=entered===4;
return(<main className="container">
<div className="brand"><div className="logo">🧪</div><div><h1>HELL’S CHEMISTRY CASINO</h1><p>PLAYER SCORE TERMINAL</p></div></div>
<div className="mission accent"><DevilMascot size={84}/><div><strong>실험실 침공 발생!</strong><p>미니게임을 클리어해 악마를 막고 실험실을 구원하세요.</p></div></div>
<div className="statusbar"><span className={`badge ${online?"ok":"bad"}`}>{online?"🟢 SYSTEM ONLINE":"🔴 연결 끊김 · 재연결 시도 중"}</span><span>마지막 업데이트 {updated}</span></div>
<section className="card"><div style={{display:"flex",justifyContent:"space-between",flexWrap:"wrap",gap:8,alignItems:"center"}}><div><div className="small">MY CHEMISTRY SCORE</div><h2 style={{margin:"2px 0"}}>PLAYER ID {data.id}</h2><span className="badge">{playerStatus(data.scores,data.reward)}</span></div><DevilMascot size={96}/></div>
<div className="grid grid-4" style={{marginTop:12}}>{GAMES.map((g,i)=>(<div key={g.id} className="card game-card" style={{textAlign:"center",padding:12}}><span className="game-pill">{g.code}</span><div className="gamename">{g.name}</div><div className="gamescore">{data.scores[i]===null?"미입력":`${data.scores[i]}점`}</div><span className={`badge ${data.scores[i]===null?"warn":"ok"}`}>{data.scores[i]===null?"진행 중":"입력 완료"}</span></div>))}</div>
<div className="card" style={{marginTop:12,background:"var(--sky)"}}><div style={{display:"flex",justifyContent:"space-between",flexWrap:"wrap"}}><div><div className="small">현재 총점</div><div style={{fontSize:32,fontWeight:900}}>{data.total}<span style={{fontSize:15}}> / 8</span></div></div><div style={{textAlign:"right"}}><div className="small">RESULT STATUS</div><div style={{fontSize:20,fontWeight:800}}>{complete?gradeOf(data.total):"등급 산정 대기"}</div><span className={`badge ${data.reward==="done"?"ok":"warn"}`}>{data.reward==="done"?"상품 지급 완료":"상품 지급 대기"}</span></div></div><p className="small">{complete?"모든 게임이 완료되어 최종 결과가 확정되었습니다.":"모든 게임 점수가 입력되면 최종 등급이 확정됩니다."}</p></div>
</section></main>);}
