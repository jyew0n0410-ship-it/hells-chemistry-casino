
import {NextResponse} from "next/server";
import {ensureSchema} from "@/lib/db";
export async function POST(req){const{game,pin}=await req.json();if(![1,2,3,4].includes(game))return NextResponse.json({error:"잘못된 게임 번호"},{status:400});if(pin!==process.env[`BOOTH_PIN_${game}`])return NextResponse.json({error:"부스 PIN이 올바르지 않습니다."},{status:401});await ensureSchema();return NextResponse.json({ok:true});}
