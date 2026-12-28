"use client";
import {useEffect,useState} from "react";
import {useParams} from "next/navigation";
import {GAMES,gradeOf,playerStatus,prizeOf,PRIZE_TABLE} from "@/lib/shared";
import {GAME_HERO,CHAR} from "@/lib/chars";
import Char from "@/components/Char";
export default function PlayerPage(){
const {id,token}=useParams();const [data,setData]=useState(null);const [error,setError]=useState("");
const [online,setOnline]=useState(true);const [updated,setUpdated]=useState("");
async function load(){try{const res=await fetch(`/api/player/${encodeURIComponent(id)}?token=${encodeURIComponent(token)}`);const json=await res.json();if(!res.ok){setError(json.error||"접근할 수 없습니다.");setOnline(false);return;}setData(json);setError("");setOnline(true);setUpdated(new Date().toLocaleTimeString("ko-KR"));}catch{setOnline(false);}}
useEffect(()=>{load();const t=setInterval(load,2000);return()=>clearInterval(t);},[id,token]);
if(error)return<main className="container"><div className="card"><div className="empty"><Char src={CHAR("chii-cry")} size={90}/><h2>접근 제한</h2><p>{error}</p><span className="small">운영자에게 QR ACCESS PASS를 다시 요청하세요.</span></div></div></main>;
if(!data)return<main className="container"><div className="card"><div className="empty"><Char src={CHAR("chii-sleep")} size={110} className="bob"/>불러오는 중...</div></div></main>;
const entered=data.scores.filter(s=>s!==null).length;const complete=entered===4;const rewarded=data.reward==="done";
const prize=prizeOf(data.total);
const state=rewarded?CHAR("chii-heart"):complete?CHAR("hachi-halo"):entered===0?CHAR("chii-peek"):CHAR("chii-hero");
const msgText=rewarded?"상품 지급 완료! 실험실을 구원했어요.":complete?"모든 악마를 물리쳤어요! 상품 수령 장소로 가세요.":entered===0?"아직 악마들이 숨어 있어요. 부스를 돌며 도전하세요.":`악마 ${entered}/4 처치! 남은 부스에 도전하세요.`;
const prizeText=complete?(prize?`🎉 ${prize}`:"이번에는 상품 대상이 아니에요"):(prize?`현재 점수 기준 ${prize}`:"4점 이상부터 상품을 받을 수 있어요");
return(<main className="container">
<div className="brand"><div className="logo">🧪</div><div><h1>HELL’S CHEMISTRY CASINO</h1><p>PLAYER SCORE TERMINAL</p></div></div>
<div className="mission"><Char src={state} size={96} className="bob"/><div><strong>🔥 실험실 침공 발생!</strong><p>{msgText}</p></div></div>
<div className="statusbar"><span className={`badge ${online?"ok":"bad"}`}>{online?"🟢 SYSTEM ONLINE":"🔴 연결 끊김 · 재연결 시도 중"}</span><span>마지막 업데이트 {updated}</span></div>
<section className="card"><div className="hero-row"><div><div className="small">MY CHEMISTRY SCORE</div><h2 style={{margin:"2px 0"}}>PLAYER ID {data.id}</h2><span className="badge">{playerStatus(data.scores,data.reward)}</span></div></div>
<div className="grid grid-4" style={{marginTop:12}}>{GAMES.map((g,i)=>(<div key={g.id} className={`card game-card ${data.scores[i]!==null?"cleared":""}`}><Char src={GAME_HERO(g.id)} size={72} className="" alt={g.name}/><div style={{marginTop:6}}><span className="game-pill">{g.code}</span></div><div className="gamename">{g.name}</div><div className="gamescore">{data.scores[i]===null?"미입력":`${data.scores[i]}점`}</div><span className={`badge ${data.scores[i]===null?"warn":"ok"}`}>{data.scores[i]===null?"진행 중":"✔ 입력 완료"}</span></div>))}</div>
<div className="card total" style={{marginTop:12}}><div className="hero-row"><div><div className="small">현재 총점</div><div style={{fontSize:34,fontWeight:900}}>{data.total}<span style={{fontSize:15}}> / 8</span></div></div><div style={{textAlign:"right"}}><div className="small">RESULT STATUS</div><div style={{fontSize:20,fontWeight:900}}>{complete?gradeOf(data.total):"등급 산정 대기"}</div><span className={`badge ${rewarded?"ok":"warn"}`}>{rewarded?"상품 지급 완료":"상품 지급 대기"}</span></div></div><p className="small">{complete?"모든 게임이 완료되어 최종 결과가 확정되었습니다.":"모든 게임 점수가 입력되면 최종 등급이 확정됩니다."}</p></div>
<div className="card" style={{marginTop:12}}><h2>🎁 내가 받을 상품</h2><div style={{fontSize:20,fontWeight:900,marginBottom:10}}>{prizeText}</div>
<table><thead><tr><th>점수</th><th>상품</th></tr></thead><tbody>{PRIZE_TABLE.map(p=>(<tr key={p.min} className={prize===p.prize?"done":""}><td><strong>{p.range}</strong></td><td>{p.prize}</td></tr>))}</tbody></table></div>
</section></main>);}
