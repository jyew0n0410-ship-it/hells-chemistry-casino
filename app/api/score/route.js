
import {NextResponse} from "next/server";
import {sql} from "@vercel/postgres";
import {ensureSchema,log} from "@/lib/db";
export async function POST(req){try{const{game,pin,playerId,score}=await req.json();
if(![1,2,3,4].includes(game))return NextResponse.json({error:"잘못된 게임 번호"},{status:400});
if(pin!==process.env[`BOOTH_PIN_${game}`])return NextResponse.json({error:"해당 부스의 점수를 입력할 권한이 없습니다."},{status:401});
if(!Number.isInteger(score)||score<0||score>2)return NextResponse.json({error:"점수는 0, 1, 2 중 하나여야 합니다."},{status:400});
if(!playerId||typeof playerId!=="string")return NextResponse.json({error:"참가 번호가 필요합니다."},{status:400});
await ensureSchema();const exists=await sql`SELECT id FROM players WHERE id=${playerId}`;if(exists.rows.length===0)return NextResponse.json({error:"존재하지 않는 참가 번호입니다."},{status:404});
const before=await sql`SELECT score FROM scores WHERE player_id=${playerId} AND game=${game}`;
await sql`INSERT INTO scores (player_id,game,score,updated_by) VALUES (${playerId},${game},${score},${`BOOTH_${game}`}) ON CONFLICT (player_id,game) DO UPDATE SET score=EXCLUDED.score,updated_at=NOW(),updated_by=EXCLUDED.updated_by`;
await log(`BOOTH_${game}`,before.rows.length?"score_update":"score_create",playerId,{game,before:before.rows[0]?.score??null,after:score});
return NextResponse.json({ok:true,playerId,game,score});}catch(e){return NextResponse.json({error:e.message||"서버 오류"},{status:500});}}
