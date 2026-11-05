
import {NextResponse} from "next/server";
import {sql} from "@vercel/postgres";
import {ensureSchema,log} from "@/lib/db";
export async function POST(req){const{pin,playerId,status}=await req.json();
if(pin!==process.env.ADMIN_PIN)return NextResponse.json({error:"관리자 권한이 필요합니다."},{status:401});
if(!["pending","done"].includes(status))return NextResponse.json({error:"잘못된 상태"},{status:400});
await ensureSchema();
await sql`INSERT INTO rewards (player_id,status,updated_by) VALUES (${playerId},${status},'ADMIN') ON CONFLICT (player_id) DO UPDATE SET status=EXCLUDED.status,updated_at=NOW(),updated_by='ADMIN'`;
await log("ADMIN","reward_update",playerId,{status});return NextResponse.json({ok:true});}
