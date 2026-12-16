import prisma from "@/lib/prisma";
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { getSession, sanitizeUser } from "@/lib/auth";

export async function POST(request) {
    try {
        const session = await getSession(request);
        if (!session) {
            return NextResponse.json({ status: false, message: "Authentication required" }, { status: 401 });
        }

        const data = await request.json();
        const userId = Number(data.id);
        if (!Number.isInteger(userId) || userId < 1) {
            return NextResponse.json({ status: false, message: "Invalid user ID" }, { status: 400 });
        }
        if (session.role !== "admin" && session.id !== String(userId)) {
            return NextResponse.json({ status: false, message: "Forbidden" }, { status: 403 });
        }

        let password
        if (data.password) {
            const hashedPassword = await bcrypt.hash(data.password, 10);
            password = hashedPassword
        }

        const user = await prisma.user.update({
            where: {
                id: userId
            }
            , data: {
                name: data.name || undefined,
                image: data.image || undefined,
                bio: data.bio || undefined,
                address: data.address || undefined,
                phoneNo: data.phoneNo || undefined,
                city: data.city || undefined,
                country: data.country || undefined,
                province: data.province || undefined,
                zipcode: data.zipcode || undefined,
                password: password || undefined,
                username: data.username || undefined,
                updatedAt: new Date()
            }
        })
        if (user) {
            return NextResponse.json({
                status: true,
                user: sanitizeUser(user),
            }, { status: 200 })
        } else {
            return NextResponse.json({ status: true, message: "user not exist" }, { status: 201 })
        }
    } catch (error) {
        return NextResponse.json({ status: false, message: "Failed to update user" }, { status: 500 })
    }
}