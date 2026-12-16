import prisma from "@/lib/prisma";
import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";

export async function GET(request,{params}){
    const id = params.id
    try {
        const session = await getSession(request);
        if (!session) {
            return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
        }
        if (session.role !== "admin" && session.id !== String(id)) {
            return NextResponse.json({ success: false, message: "Forbidden" }, { status: 403 });
        }
        const carsubmisions = await prisma.CarSubmission.findMany({
            where:{
                sellerId: parseInt(id)
            },
            include:{
                User: { select: { id: true, name: true, email: true } },
                SubmissionImages: true,
                Brand:true,
            }
        })
        return NextResponse.json({success:true,data:carsubmisions})
        
    } catch (error) {
        return NextResponse.json({success:false,message:"Failed to fetched car submissions"})
    }
}