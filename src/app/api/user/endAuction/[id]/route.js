import prisma from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function POST(request, { params }) {
    const id = params.id;
    try {
        const auction = await prisma.auction.findUnique({
            where: {
                id: parseInt(id)
            }
        })
        if (!auction) {
            return NextResponse.json({ success: false, message: "Auction not found" }, { status: 404 });
        }
        if (auction.status !== "Live" || new Date(auction.endDate) > new Date()) {
            return NextResponse.json({ success: false, message: "Auction already ended" }, { status: 400 });
        }
        const updatedAuction = await prisma.auction.update({
            where: { id: parseInt(id) },
            data: { status: "Ended" }
        });
        return NextResponse.json({
            success: true,
            data: updatedAuction
        }, { status: 200 })

    } catch (error) {
        console.error("Error ending auction:", error);
        return NextResponse.json({ success: false, message: "Internal Server Error" }, { status: 500 });
    }

}