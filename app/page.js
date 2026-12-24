"use client";
import Link from "next/link";
import {GAMES} from "@/lib/shared";
import {GAME_HERO,CHAR} from "@/lib/chars";
import Char from "@/components/Char";
export default function Home(){return(
<main className="container">
<div className="brand"><div className="logo">🧪</div><div><h1>HELL’S CHEMISTRY CASINO</h1><p>PLAYER SCORE TERMINAL · LIVE SYSTEM</p></div></div>
<div className="mission"><Char src={CHAR("group-a")} size={150} className="bob"/><div><strong>🔥 실험실 침공 발생!</strong><p>악마들이 화학 실험실을 점령했습니다. 4개의 미니게임을 클리어해 실험실을 되찾으세요.</p></div></div>
<section className="card"><h2>운영 화면 선택</h2>
<p className="small">부스 담당자는 자신의 게임 화면으로, 참가자는 QR 코드 또는 전용 링크로 접속하세요.</p>
<div className="grid grid-2" style={{marginTop:12}}>
{GAMES.map(g=>(<Link key={g.id} href={`/booth/${g.id}`} style={{textDecoration:"none"}}><button className="secondary bigbtn"><Char src={GAME_HERO(g.id)} size={46}/><span><div style={{fontSize:11,letterSpacing:1}}>{g.code} · BOOTH</div><div style={{fontSize:17}}>{g.name}</div></span></button></Link>))}
<Link href="/admin" style={{textDecoration:"none"}}><button className="evil bigbtn"><Char src={CHAR("group-c")} size={60}/><span><div style={{fontSize:11,letterSpacing:1}}>MASTER CONTROL</div><div style={{fontSize:17}}>관리자 · 상품 지급</div></span></button></Link>
</div></section></main>);}
