import prisma from "@/lib/prisma";
import { NextResponse } from "next/server";
import { getSession, sanitizeUser } from "@/lib/auth";

export async function GET(request,{params}){
    try {
        const id = Number(params.id);
        const session = await getSession(request);
        if (!Number.isInteger(id) || id < 1) {
            return NextResponse.json({ success: false, message: "Invalid user ID" }, { status: 400 });
        }
        if (!session || (session.role !== "admin" && session.id !== String(id))) {
            return NextResponse.json({ success: false, message: "Forbidden" }, { status: session ? 403 : 401 });
        }
        const user = await prisma.user.findUnique({
            where: {id},
            include:{
                Submissions:{
                    include:{
                        SubmissionImages:true
                    }
                },
                Bids:true,
                Auctions:true
            }    
    })
        if (!user) {
           return NextResponse.json({success:true, message:"User not exist"},{status:201})
            }

            return NextResponse.json({
                success: true,
                user: sanitizeUser(user),
            },{status:200})
            
        
    } catch (error) {
        console.error("Error is", error);
        return NextResponse.json({
            success: false,
            message: "Failed to create user",
            error: error.message,
        }, { status: 500 });
    }
}