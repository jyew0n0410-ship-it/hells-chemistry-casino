"use client";
import {useEffect,useState} from "react";
import {GAMES,gradeOf,playerStatus,prizeOf} from "@/lib/shared";
import {CHAR} from "@/lib/chars";
import Char from "@/components/Char";
export default function Admin(){
const [pin,setPin]=useState("");const [authed,setAuthed]=useState(false);const [rows,setRows]=useState([]);
const [query,setQuery]=useState("");const [newId,setNewId]=useState("");const [count,setCount]=useState(5);
const [msg,setMsg]=useState(null);const [online,setOnline]=useState(true);const [updated,setUpdated]=useState("");const [qr,setQr]=useState(null);
async function load(silent=false){try{const res=await fetch(`/api/admin/data?pin=${encodeURIComponent(pin)}`);const data=await res.json();if(!res.ok){if(!silent)setMsg({type:"bad",text:data.error});setOnline(false);return;}setRows(data.players);setOnline(true);setUpdated(new Date().toLocaleTimeString("ko-KR"));if(!silent)setAuthed(true);}catch{setOnline(false);}}
useEffect(()=>{if(!authed)return;load(true);const t=setInterval(()=>load(true),2000);return()=>clearInterval(t);},[authed,pin]);
async function post(url,body,okText){const res=await fetch(url,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...body,pin})});const data=await res.json();if(!res.ok){setMsg({type:"bad",text:data.error||"작업 실패"});return false;}setMsg({type:"ok",text:okText});await load(true);return true;}
async function createPlayers(){if(!newId.trim()&&count<1)return;const ok=await post("/api/players",{mode:newId.trim()?"single":"bulk",playerId:newId.trim(),count},"참가자 등록 완료");if(ok)setNewId("");}
function exportCsv(kind){window.open(`/api/export?pin=${encodeURIComponent(pin)}&kind=${kind}`,"_blank");}
function backup(){window.open(`/api/backup?pin=${encodeURIComponent(pin)}`,"_blank");}
async function restore(e){const file=e.target.files?.[0];if(!file)return;const text=await file.text();await post("/api/backup",{restore:JSON.parse(text)},"백업 복원 완료");e.target.value="";}
async function showQr(row){const QRCode=(await import("qrcode")).default;const url=`${window.location.origin}/player/${encodeURIComponent(row.id)}/${row.token}`;const dataUrl=await QRCode.toDataURL(url,{width:320,margin:2,color:{dark:"#10254d",light:"#ffffff"}});setQr({id:row.id,url,dataUrl});}
const filtered=rows.filter(r=>!query.trim()||r.id.includes(query.trim()));
const done=filtered.filter(r=>r.entered===4);const progress=filtered.filter(r=>r.entered<4);
const rankMap={};[...done].sort((a,b)=>b.total-a.total).forEach(r=>{rankMap[r.id]=(rankMap[r.total]??=Object.values(rankMap).filter(x=>x.total===r.total).length+1);});
if(!authed)return(<main className="container"><div className="brand"><div className="logo">🧪</div><div><h1>HELL’S CHEMISTRY CASINO</h1><p>MASTER CONTROL</p></div></div>
<section className="card"><div className="empty"><Char src={CHAR("chii-peek")} size={84}/></div><h2>관리자 인증</h2><input type="password" placeholder="관리자 PIN" value={pin} onChange={e=>setPin(e.target.value)}/><button className="evil" style={{width:"100%",marginTop:10}} onClick={()=>load(false)}>MASTER CONTROL 입장</button>{msg&&<div className={`notice ${msg.type}`} style={{marginTop:10}}>{msg.text}</div>}</section></main>);
return(<main className="container">
<div className="brand"><div className="logo">🧪</div><div><h1>HELL’S CHEMISTRY CASINO</h1><p>MASTER CONTROL · LIVE LEADERBOARD</p></div></div>
<div className="mission"><Char src={CHAR("group-b")} size={170} className="bob"/><div><strong>🔥 LAB BREACH RESPONSE</strong><p>악마의 침공 상황을 실시간으로 관제하고, 미션을 완료한 참가자에게 상품을 지급하세요.</p></div></div>
<div className="statusbar"><span className={`badge ${online?"ok":"bad"}`}>{online?"🟢 SYSTEM ONLINE":"🔴 연결 끊김"}</span><span>전체 {rows.length}명 · 완료 {done.length}명 · 진행 중 {progress.length}명</span><span>마지막 동기화 {updated}</span></div>
{msg&&<div className={`notice ${msg.type}`} style={{marginBottom:10}}>{msg.text}</div>}
<section className="card"><h2>참가자 등록 · QR ACCESS PASS</h2>
<div className="grid grid-2"><div><input placeholder="직접 등록: 001" value={newId} onChange={e=>setNewId(e.target.value)}/><button className="ghost" style={{width:"100%",marginTop:8}} onClick={createPlayers}>참가자 등록</button></div>
<div><input type="number" min="1" max="200" value={count} onChange={e=>setCount(Number(e.target.value))}/><button className="ghost" style={{width:"100%",marginTop:8}} onClick={()=>{setNewId("");createPlayers();}}>일괄 등록</button></div></div>
<div className="grid grid-4" style={{marginTop:10}}><button className="secondary" onClick={()=>exportCsv("players")}>참가자 링크 CSV</button><button className="secondary" onClick={()=>exportCsv("scores")}>전체 점수 CSV</button><button className="secondary" onClick={backup}>JSON 백업</button>
<label className="secondary" style={{display:"grid",placeItems:"center",border:"2px solid var(--navy)",borderRadius:14,minHeight:48,cursor:"pointer",fontWeight:800}}>백업 복원<input type="file" accept=".json" hidden onChange={restore}/></label></div></section>
<section className="card" style={{marginTop:12}}><h2>검색</h2><input placeholder="참가 번호 검색" value={query} onChange={e=>setQuery(e.target.value)}/></section>
<section className="card" style={{marginTop:12}}><h2>🏆 완료 참가자 · 순위</h2><div style={{overflowX:"auto"}}><table>
<thead><tr><th>순위</th><th>PLAYER ID</th>{GAMES.map(g=><th key={g.id}>{g.code}</th>)}<th>총점</th><th>등급</th><th>받을 상품</th><th>REWARD</th><th>관리</th></tr></thead>
<tbody>{done.map(r=>(<tr key={r.id} className="done"><td><strong>{rankMap[r.id]}</strong></td><td>{r.id}</td>{r.scores.map((s,i)=><td key={i}>{s===null?"-":s}</td>)}<td><strong>{r.total}</strong></td><td>{gradeOf(r.total)}</td><td style={{fontWeight:900,color:"var(--crimson)"}}>{prizeOf(r.total)||"상품 없음"}</td><td><span className={`badge ${r.reward==="done"?"ok":"warn"}`}>{r.reward==="done"?"지급 완료":"대기"}</span></td>
<td style={{whiteSpace:"nowrap"}}><button className="ghost" onClick={()=>showQr(r)}>QR</button>{" "}<button className="evil" onClick={()=>post("/api/reward",{playerId:r.id,status:r.reward==="done"?"pending":"done"},"상품 지급 상태 변경")}>{r.reward==="done"?"지급 취소":"지급 완료"}</button>{" "}<button className="danger" onClick={()=>{if(confirm(`${r.id} 참가 기록을 삭제할까요? 이 작업은 되돌릴 수 없습니다.`))post("/api/players/delete",{playerId:r.id},"삭제 완료");}}>삭제</button></td></tr>))}
{done.length===0&&<tr><td colSpan={11}><div className="empty"><Char src={CHAR("chii-sleep")} size={90}/>아직 모든 게임을 클리어한 참가자가 없습니다.</div></td></tr>}</tbody></table></div></section>
<section className="card" style={{marginTop:12}}><h2>진행 중 참가자</h2><div style={{overflowX:"auto"}}><table>
<thead><tr><th>PLAYER ID</th>{GAMES.map(g=><th key={g.id}>{g.code}</th>)}<th>입력 상태</th><th>현재 점수 기준 상품</th><th>관리</th></tr></thead>
<tbody>{progress.map(r=>(<tr key={r.id}><td>{r.id}</td>{r.scores.map((s,i)=><td key={i}>{s===null?"미입력":s}</td>)}<td><span className="badge warn">{playerStatus(r.scores,r.reward)}</span></td><td>{prizeOf(r.total)||"-"}</td><td style={{whiteSpace:"nowrap"}}><button className="ghost" onClick={()=>showQr(r)}>QR</button>{" "}<button className="danger" onClick={()=>{if(confirm(`${r.id} 참가 기록을 삭제할까요?`))post("/api/players/delete",{playerId:r.id},"삭제 완료");}}>삭제</button></td></tr>))}
{progress.length===0&&<tr><td colSpan={8}>모든 참가자가 완료되었습니다.</td></tr>}</tbody></table></div></section>
{qr&&(<div className="card" style={{marginTop:12,textAlign:"center"}}><h2>QR ACCESS PASS · {qr.id}</h2><div style={{display:"flex",justifyContent:"center",alignItems:"center",gap:10}}><img src={qr.dataUrl} alt={`${qr.id} QR`} style={{width:220,borderRadius:14}}/><Char src={CHAR("usagi-wink")} size={90} className="bob"/></div><p className="link">{qr.url}</p><button className="secondary" onClick={()=>window.print()}>인쇄</button>{" "}<button className="ghost" onClick={()=>setQr(null)}>닫기</button></div>)}
</main>);}
