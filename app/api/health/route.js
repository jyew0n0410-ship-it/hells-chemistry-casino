
import {NextResponse} from "next/server";
import {ensureSchema} from "@/lib/db";
export async function GET(){try{await ensureSchema();return NextResponse.json({ok:true});}catch(e){return NextResponse.json({ok:false,error:e.message},{status:500});}}
