
import {NextResponse} from "next/server";
import {sql} from "@vercel/postgres";
import {ensureSchema} from "@/lib/db";
export async function GET(req){const url=new URL(req.url);const game=Number(url.searchParams.get("game"));const pin=url.searchParams.get("pin");const playerId=url.searchParams.get("playerId")||"";
if(![1,2,3,4].includes(game)||pin!==process.env[`BOOTH_PIN_${game}`])return NextResponse.json({error:"권한이 없습니다."},{status:401});
await ensureSchema();const p=await sql`SELECT id FROM players WHERE id=${playerId}`;if(p.rows.length===0)return NextResponse.json({error:"존재하지 않는 참가 번호입니다."},{status:404});
const s=await sql`SELECT score FROM scores WHERE player_id=${playerId} AND game=${game}`;return NextResponse.json({id:playerId,score:s.rows[0]?.score??null});}
