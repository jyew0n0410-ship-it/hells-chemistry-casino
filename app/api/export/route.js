
import {NextResponse} from "next/server";
import {sql} from "@vercel/postgres";
import {ensureSchema} from "@/lib/db";
function csv(rows){return rows.map(r=>r.map(v=>`"${String(v??"").replaceAll('"','""')}"`).join(",")).join("\n");}
export async function GET(req){const url=new URL(req.url);const pin=url.searchParams.get("pin");const kind=url.searchParams.get("kind");
if(pin!==process.env.ADMIN_PIN)return NextResponse.json({error:"관리자 권한이 필요합니다."},{status:401});
await ensureSchema();
const players=await sql`SELECT id,token,created_at FROM players ORDER BY id`;
const scores=await sql`SELECT player_id,game,score,updated_at,updated_by FROM scores ORDER BY player_id,game`;
const rewards=await sql`SELECT player_id,status,updated_at FROM rewards`;
const sm={};for(const s of scores.rows)(sm[s.player_id]??=[null,null,null,null])[s.game-1]=s.score;
const rm=Object.fromEntries(rewards.rows.map(r=>[r.player_id,r.status]));
let body,filename;
if(kind==="players"){const origin=url.origin;body=csv([["player_id","access_url","created_at"],...players.rows.map(p=>[p.id,`${origin}/player/${p.id}/${p.token}`,p.created_at])]);filename="player-links.csv";}
else{body=csv([["player_id","game01","game02","game03","game04","total","grade","reward_status","created_at"],...players.rows.map(p=>{const a=sm[p.id]??[null,null,null,null];const total=a.reduce((x,y)=>x+(y??0),0);const g=total<=2?"견습생":total<=5?"선임 연구원":"실험실 구원자";return[p.id,...a,total,a.every(x=>x!==null)?g:"",rm[p.id]??"pending",p.created_at];})]);filename="all-scores.csv";}
return new NextResponse("\uFEFF"+body,{headers:{"Content-Type":"text/csv; charset=utf-8","Content-Disposition":`attachment; filename="${filename}"`}});}
