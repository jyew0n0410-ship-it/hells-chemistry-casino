
import {NextResponse} from "next/server";
import {sql} from "@vercel/postgres";
import {ensureSchema,makeToken,log} from "@/lib/db";
export async function POST(req){const{pin,mode,playerId,count}=await req.json();
if(pin!==process.env.ADMIN_PIN)return NextResponse.json({error:"관리자 PIN이 올바르지 않습니다."},{status:401});
await ensureSchema();
if(mode==="single"){if(!playerId)return NextResponse.json({error:"참가 번호를 입력하세요."},{status:400});
const dup=await sql`SELECT 1 FROM players WHERE id=${playerId}`;if(dup.rows.length)return NextResponse.json({error:"이미 존재하는 참가 번호입니다."},{status:409});
const token=makeToken();await sql`INSERT INTO players (id,token) VALUES (${playerId},${token})`;await log("ADMIN","player_create",playerId,{});return NextResponse.json({ok:true,playerId,token});}
const n=Math.min(Math.max(Number(count)||0,1),200);const created=[];
for(let i=1;i<=n;i++){const id=String(i).padStart(3,"0");const dup=await sql`SELECT 1 FROM players WHERE id=${id}`;if(dup.rows.length)continue;const token=makeToken();await sql`INSERT INTO players (id,token) VALUES (${id},${token})`;created.push({id,token});}
await log("ADMIN","player_bulk_create",null,{created:created.length});return NextResponse.json({ok:true,created});}
