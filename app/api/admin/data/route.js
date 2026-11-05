
import {NextResponse} from "next/server";
import {sql} from "@vercel/postgres";
import {ensureSchema} from "@/lib/db";
export async function GET(req){const pin=new URL(req.url).searchParams.get("pin");
if(pin!==process.env.ADMIN_PIN)return NextResponse.json({error:"관리자 권한이 필요합니다."},{status:401});
await ensureSchema();
const players=await sql`SELECT id,token,created_at FROM players ORDER BY id`;
const scores=await sql`SELECT player_id,game,score FROM scores ORDER BY player_id,game`;
const rewards=await sql`SELECT player_id,status FROM rewards`;
const scoreMap={};for(const s of scores.rows)(scoreMap[s.player_id]??=[null,null,null,null])[s.game-1]=s.score;
const rewardMap=Object.fromEntries(rewards.rows.map(r=>[r.player_id,r.status]));
const data=players.rows.map(p=>{const arr=scoreMap[p.id]??[null,null,null,null];return{id:p.id,token:p.token,created_at:p.created_at,scores:arr,entered:arr.filter(x=>x!==null).length,total:arr.reduce((a,b)=>a+(b??0),0),reward:rewardMap[p.id]??"pending"};});
return NextResponse.json({players:data,serverTime:new Date().toISOString()});}
