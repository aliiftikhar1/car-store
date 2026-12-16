import { NextResponse } from "next/server";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/auth";

function isAllowedSellerRequest(pathname, method, session) {
    const sellerScopedRead = pathname.match(
        /^\/api\/admin\/(?:auctionmanagement|myAuctions|myEndedAuctions)\/(\d+)$/,
    );
    if (method === "GET" && sellerScopedRead) {
        return sellerScopedRead[1] === session.id;
    }

    return (
        (method === "GET" &&
            ["/api/admin/carsubmissions", "/api/admin/approvedcarsubmissions"].includes(pathname)) ||
        (method === "PUT" && /^\/api\/admin\/carsubmissions\/\d+$/.test(pathname))
    );
}

export async function proxy(request) {
    const { pathname } = request.nextUrl;
    const isAdminPage = pathname === "/Admin" || pathname.startsWith("/Admin/");
    const isSellerPage = pathname === "/Seller" || pathname.startsWith("/Seller/");
    const isAdminApi = pathname.startsWith("/api/admin/");
    if (!isAdminPage && !isSellerPage && !isAdminApi) {
        return NextResponse.next();
    }
    if (
        isAdminApi &&
        request.method === "GET" &&
        ["/api/admin/auctionmanagement/Live", "/api/admin/slidermanagement"].includes(pathname)
    ) {
        return NextResponse.next();
    }
    if (pathname === "/api/admin/login") {
        return NextResponse.next();
    }

    const session = await verifySessionToken(
        request.cookies.get(SESSION_COOKIE_NAME)?.value,
    );
    if (!session) {
        if (isAdminApi) {
            return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
        }
        return NextResponse.redirect(new URL(isSellerPage ? "/Sell" : "/Login", request.url));
    }

    if (session.role === "admin") {
        return NextResponse.next();
    }
    if (session.role === "seller" && isSellerPage) {
        return NextResponse.next();
    }
    if (session.role === "seller" && isAdminApi &&
        isAllowedSellerRequest(pathname, request.method, session)) {
        return NextResponse.next();
    }

    if (isAdminApi) {
        return NextResponse.json({ success: false, message: "Forbidden" }, { status: 403 });
    }
    return NextResponse.redirect(new URL("/", request.url));
}

export const config = {
    matcher: ["/Admin/:path*", "/Seller/:path*", "/api/admin/:path*"],
};
