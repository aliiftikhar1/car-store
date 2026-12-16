import { NextResponse } from "next/server"
import prisma from "@/lib/prisma"
import { getSession } from "@/lib/auth"

export async function GET(request, { params }) {
  try {
    const session = await getSession(request)
    if (session.role === "seller" && params.id !== session.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    const endedAuctions = await prisma.auction.findMany({
      where: {
        status: "ended",
        ...(session.role === "seller" ? { sellerId: Number(session.id) } : {}),
      },
      include: {
        CarSubmission: {
          select: {
            vehicleMake: true,
            vehicleModel: true,
            vehicleYear: true,
            mileage: true,
            mileageUnit: true,
            condition: true,
          },
        },
        Bids: {
          orderBy: {
            price: "desc",
          },
          take: 1,
          select: {
            price: true,
            currency: true,
          },
        },
      },
    })

    const formattedAuctions = endedAuctions.map((auction) => ({
      ...auction,
      highestBid: auction.Bids[0] || null,
    }))

    return NextResponse.json(formattedAuctions)
  } catch (error) {
    console.error("Error fetching ended auctions:", error)
    return NextResponse.json({ error: "Error fetching ended auctions" }, { status: 500 })
  }
}

