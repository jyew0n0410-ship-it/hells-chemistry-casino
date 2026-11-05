
import {NextResponse} from "next/server";
import {sql} from "@vercel/postgres";
import {ensureSchema,log} from "@/lib/db";
export async function POST(req){const{pin,playerId}=await req.json();
if(pin!==process.env.ADMIN_PIN)return NextResponse.json({error:"관리자 권한이 필요합니다."},{status:401});
await ensureSchema();await sql`DELETE FROM players WHERE id=${playerId}`;await log("ADMIN","player_delete",playerId,{});return NextResponse.json({ok:true});}
