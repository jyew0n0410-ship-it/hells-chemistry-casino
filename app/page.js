
"use client";
import Link from "next/link";
import {GAMES} from "@/lib/shared";
export default function Home(){return(
<main className="container">
<div className="brand"><div className="logo">🧪</div><div><h1>HELL’S CHEMISTRY CASINO</h1><p>PLAYER SCORE TERMINAL · LIVE SYSTEM</p></div></div>
<section className="card"><div className="mascot">🧑‍🔬🎰</div><h2>운영 화면 선택</h2>
<p className="small">부스 담당자는 자신의 게임 화면으로, 참가자는 QR 코드 또는 전용 링크로 접속하세요.</p>
<div className="grid grid-2" style={{marginTop:16}}>
{GAMES.map(g=>(<Link key={g.id} href={`/booth/${g.id}`} style={{textDecoration:"none"}}><button className="secondary" style={{width:"100%",textAlign:"left"}}><div style={{fontSize:13,letterSpacing:1}}>{g.code} · BOOTH TERMINAL</div><div style={{fontSize:20}}>{g.name}</div></button></Link>))}
<Link href="/admin" style={{textDecoration:"none"}}><button style={{width:"100%",textAlign:"left"}}><div style={{fontSize:13,letterSpacing:1}}>MASTER CONTROL</div><div style={{fontSize:20}}>관리자 · 상품 지급</div></button></Link>
</div></section></main>);}
