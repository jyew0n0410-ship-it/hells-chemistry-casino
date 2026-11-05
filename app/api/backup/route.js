
import {NextResponse} from "next/server";
import {sql} from "@vercel/postgres";
import {ensureSchema,log} from "@/lib/db";
export async function GET(req){const pin=new URL(req.url).searchParams.get("pin");
if(pin!==process.env.ADMIN_PIN)return NextResponse.json({error:"관리자 권한이 필요합니다."},{status:401});
await ensureSchema();
const players=await sql`SELECT * FROM players ORDER BY id`;
const scores=await sql`SELECT * FROM scores ORDER BY player_id,game`;
const rewards=await sql`SELECT * FROM rewards ORDER BY player_id`;
const audits=await sql`SELECT * FROM audit_log ORDER BY created_at DESC LIMIT 1000`;
const payload={exported_at:new Date().toISOString(),players:players.rows,scores:scores.rows,rewards:rewards.rows,audit_log:audits.rows};
return new NextResponse(JSON.stringify(payload,null,2),{headers:{"Content-Type":"application/json","Content-Disposition":'attachment; filename="hells-chemistry-casino-backup.json"'}});}
export async function POST(req){const{pin,restore}=await req.json();
if(pin!==process.env.ADMIN_PIN)return NextResponse.json({error:"관리자 권한이 필요합니다."},{status:401});
if(!restore?.players)return NextResponse.json({error:"올바른 백업 파일이 아닙니다."},{status:400});
await ensureSchema();
for(const p of restore.players){await sql`INSERT INTO players (id,token,alias,created_at,updated_at) VALUES (${p.id},${p.token},${p.alias??null},${p.created_at??new Date().toISOString()},NOW()) ON CONFLICT (id) DO UPDATE SET token=EXCLUDED.token,alias=EXCLUDED.alias`;}
for(const s of restore.scores??[]){await sql`INSERT INTO scores (player_id,game,score,updated_at,updated_by) VALUES (${s.player_id},${s.game},${s.score},${s.updated_at??new Date().toISOString()},${s.updated_by??"RESTORE"}) ON CONFLICT (player_id,game) DO UPDATE SET score=EXCLUDED.score,updated_at=EXCLUDED.updated_at,updated_by=EXCLUDED.updated_by`;}
for(const r of restore.rewards??[]){await sql`INSERT INTO rewards (player_id,status,updated_at,updated_by) VALUES (${r.player_id},${r.status},${r.updated_at??new Date().toISOString()},${r.updated_by??"RESTORE"}) ON CONFLICT (player_id) DO UPDATE SET status=EXCLUDED.status,updated_at=EXCLUDED.updated_at`;}
await log("ADMIN","backup_restore",null,{players:restore.players.length});return NextResponse.json({ok:true});}
