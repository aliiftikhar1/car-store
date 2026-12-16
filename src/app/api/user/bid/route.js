import prisma from "@/lib/prisma";
import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";

export async function POST(request) {
  try {
    const session = await getSession(request);
    if (!session || !["customer", "seller"].includes(session.role)) {
      return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
    }
    const data = await request.json();

    const response = await prisma.bidding.create({
      data: {
        userId: Number(session.id),
        auctionId: data.auctionId,
        carId: data.carId,
        price: data.bidAmount,
        currency: data.currency,
      },
    });

    return NextResponse.json(
      { success: true, message: "Bid placed successfully", data: response },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function GET(request) {

    try {
      const session = await getSession(request);
      if (!session) {
        return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
      }
      const bid = await prisma.bidding.findMany({
        ...(session.role === "admin" ? {} : { where: { userId: Number(session.id) } }),
        include:{
            Auction:true,
            User: { select: { id: true, name: true } },
            CarSubmission:true,
        }
      });
  
      if (!bid) {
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