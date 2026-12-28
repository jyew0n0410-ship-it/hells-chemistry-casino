import {NextResponse} from "next/server";
import {sql} from "@vercel/postgres";
import {ensureSchema,log} from "@/lib/db";
export async function POST(req){try{const{game,pin,playerIds,score}=await req.json();
if(game!==2)return NextResponse.json({error:"2인 점수 입력은 2번 게임만 가능합니다."},{status:400});
if(pin!==process.env[`BOOTH_PIN_${game}`])return NextResponse.json({error:"해당 부스의 점수를 입력할 권한이 없습니다."},{status:401});
if(!Number.isInteger(score)||score<0||score>2)return NextResponse.json({error:"점수는 0, 1, 2 중 하나여야 합니다."},{status:400});
if(!Array.isArray(playerIds)||playerIds.length!==2||playerIds.some(x=>!x||typeof x!=="string"))return NextResponse.json({error:"참가 번호 2개가 필요합니다."},{status:400});
const[a,b]=playerIds.map(x=>x.trim());
if(!a||!b||a===b)return NextResponse.json({error:"서로 다른 참가 번호 2개를 입력하세요."},{status:400});
await ensureSchema();
const found=await sql`SELECT id FROM players WHERE id=${a} OR id=${b}`;
const have=found.rows.map(r=>r.id);
const missing=[a,b].filter(x=>!have.includes(x));
if(missing.length)return NextResponse.json({error:`존재하지 않는 참가 번호: ${missing.join(", ")}`},{status:404});
const before=await sql`SELECT player_id,score FROM scores WHERE game=${game} AND (player_id=${a} OR player_id=${b})`;
const by=`BOOTH_${game}`;
await sql`INSERT INTO scores (player_id,game,score,updated_by) VALUES (${a},${game},${score},${by}),(${b},${game},${score},${by}) ON CONFLICT (player_id,game) DO UPDATE SET score=EXCLUDED.score,updated_at=NOW(),updated_by=EXCLUDED.updated_by`;
for(const id of [a,b]){const prev=before.rows.find(r=>r.player_id===id);await log(by,prev?"score_update":"score_create",id,{game,pair:[a,b],before:prev?.score??null,after:score});}
return NextResponse.json({ok:true,playerIds:[a,b],game,score});}catch(e){return NextResponse.json({error:e.message||"서버 오류"},{status:500});}}
