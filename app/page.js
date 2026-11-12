"use client";
import Link from "next/link";
import {GAMES} from "@/lib/shared";
export default function Home(){return(
<main className="container">
<div className="brand"><div className="logo">🧪</div><div><h1>HELL’S CHEMISTRY CASINO</h1><p>PLAYER SCORE TERMINAL · LIVE SYSTEM</p></div></div>
<div className="mission accent"><span className="devil">😈</span><div><strong>실험실 침공 발생!</strong><p>악마가 화학 실험실을 망쳤습니다. 4개의 미니게임을 클리어해 실험실을 구원하세요.</p></div></div>
<section className="card"><div className="mascot">🧑‍🔬🎰</div><h2 style={{margin:"8px 0 4px"}}>운영 화면 선택</h2>
<p className="small">부스 담당자는 자신의 게임 화면으로, 참가자는 QR 코드 또는 전용 링크로 접속하세요.</p>
<div className="grid grid-2" style={{marginTop:12}}>
{GAMES.map(g=>(<Link key={g.id} href={`/booth/${g.id}`} style={{textDecoration:"none"}}><button className="secondary" style={{width:"100%",textAlign:"left"}}><div style={{fontSize:11,letterSpacing:1}}>{g.code} · BOOTH TERMINAL</div><div style={{fontSize:17}}>{g.name}</div></button></Link>))}
<Link href="/admin" style={{textDecoration:"none"}}><button style={{width:"100%",textAlign:"left"}}><div style={{fontSize:11,letterSpacing:1}}>MASTER CONTROL</div><div style={{fontSize:17}}>관리자 · 상품 지급</div></button></Link>
</div></section></main>);}
