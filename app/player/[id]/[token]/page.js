"use client";
import {useEffect,useState} from "react";
import {useParams} from "next/navigation";
import {GAMES,gradeOf,playerStatus} from "@/lib/shared";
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
<div className="mission accent"><span className="devil">😈</span><div><strong>실험실 침공 발생!</strong><p>미니게임을 클리어해 악마를 막고 실험실을 구원하세요.</p></div></div>
<div className="statusbar"><span className={`badge ${online?"ok":"bad"}`}>{online?"🟢 SYSTEM ONLINE":"🔴 연결 끊김 · 재연결 시도 중"}</span><span>마지막 업데이트 {updated}</span></div>
<section className="card"><div style={{display:"flex",justifyContent:"space-between",flexWrap:"wrap",gap:8}}><div><div className="small">MY CHEMISTRY SCORE</div><h2 style={{margin:"2px 0"}}>PLAYER ID {data.id}</h2><span className="badge">{playerStatus(data.scores,data.reward)}</span></div><div className="mascot">😈🧪</div></div>
<div className="grid grid-4" style={{marginTop:12}}>{GAMES.map((g,i)=>(<div key={g.id} className="card" style={{textAlign:"center",padding:12}}><div className="small">{g.code}</div><div className="gamename">{g.name}</div><div style={{fontSize:24,fontWeight:800}}>{data.scores[i]===null?"미입력":`${data.scores[i]}점`}</div><span className={`badge ${data.scores[i]===null?"warn":"ok"}`}>{data.scores[i]===null?"진행 중":"입력 완료"}</span></div>))}</div>
<div className="card" style={{marginTop:12,background:"var(--sky)"}}><div style={{display:"flex",justifyContent:"space-between",flexWrap:"wrap"}}><div><div className="small">현재 총점</div><div style={{fontSize:32,fontWeight:900}}>{data.total}<span style={{fontSize:15}}> / 8</span></div></div><div style={{textAlign:"right"}}><div className="small">RESULT STATUS</div><div style={{fontSize:20,fontWeight:800}}>{complete?gradeOf(data.total):"등급 산정 대기"}</div><span className={`badge ${data.reward==="done"?"ok":"warn"}`}>{data.reward==="done"?"상품 지급 완료":"상품 지급 대기"}</span></div></div><p className="small">{complete?"모든 게임이 완료되어 최종 결과가 확정되었습니다.":"모든 게임 점수가 입력되면 최종 등급이 확정됩니다."}</p></div>
</section></main>);}
