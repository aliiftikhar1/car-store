import prisma from "@/lib/prisma";
import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";

export async function GET(request){
    try {
        const session = await getSession(request);
        const carsubmisions = await prisma.CarSubmission.findMany({
            where:{
                status:'Approved',
                ...(session.role === "seller" ? { sellerId: Number(session.id) } : {}),
            },
            include:{
                User: { select: { id: true, name: true, email: true } },
                SubmissionImages: true
            }
        })
        return NextResponse.json({success:true,data:carsubmisions})
        
    } catch (error) {
        return NextResponse.json({success:false,message:"Failed to fetched car submissions"})
    }
}