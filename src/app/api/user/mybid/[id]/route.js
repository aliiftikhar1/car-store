import prisma from "@/lib/prisma";
import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";

export async function GET(request, { params }) {
    try {
        const session = await getSession(request);
        if (!session) {
            return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
        }
        const { id } = params;
        if (session.role !== "admin" && session.id !== String(id)) {
            return NextResponse.json({ success: false, message: "Forbidden" }, { status: 403 });
        }

        const bid = await prisma.bidding.findMany({
            where: {
                userId: parseInt(id),
            },
            include: {Auction:true,
                User: { select: { id: true, name: true } },
                CarSubmission: {
                    select: {
                        vehicleModel: true,
                        vehicleMake: true,
                        vehicleYear: true,
                        SubmissionImages: {
                            where: {
                                label: "horizontal",
                            },
                            select: {
                                name: true,
                                data: true,
                            },
                        },
                    },
                },
            },
        });

        if (!bid || bid.length === 0) {
            return NextResponse.json(
                { success: false, message: "Bid not found" },
                { status: 404 }
            );
        }

        return NextResponse.json(
            { success: true, data: bid },
            { status: 200 }
        );
    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
