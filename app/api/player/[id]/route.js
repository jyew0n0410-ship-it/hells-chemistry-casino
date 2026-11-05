
import {NextResponse} from "next/server";
import {sql} from "@vercel/postgres";
import {ensureSchema} from "@/lib/db";
export async function GET(req,{params}){const{id}=params;const token=new URL(req.url).searchParams.get("token");
if(!token)return NextResponse.json({error:"접근 토큰이 필요합니다."},{status:401});
await ensureSchema();const p=await sql`SELECT id,token FROM players WHERE id=${id}`;
if(p.rows.length===0||p.rows[0].token!==token)return NextResponse.json({error:"유효하지 않은 참가자 링크입니다."},{status:403});
const scores=await sql`SELECT game,score FROM scores WHERE player_id=${id} ORDER BY game`;
const reward=await sql`SELECT status FROM rewards WHERE player_id=${id}`;
const arr=[null,null,null,null];let total=0;for(const row of scores.rows){arr[row.game-1]=row.score;total+=row.score;}
return NextResponse.json({id,scores:arr,total,reward:reward.rows[0]?.status??"pending"});}
