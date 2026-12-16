export const SESSION_COOKIE_NAME = "car_store_session";

const SESSION_MAX_AGE_SECONDS = 60 * 60 * 8;
const encoder = new TextEncoder();

function getSecret() {
    const secret = process.env.AUTH_SECRET;
    if (!secret || secret.length < 32) {
        throw new Error("AUTH_SECRET must contain at least 32 characters");
    }
    return encoder.encode(secret);
}

function encodeBase64Url(bytes) {
    let binary = "";
    for (const byte of bytes) {
        binary += String.fromCharCode(byte);
    }
    return btoa(binary).replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
}

function decodeBase64Url(value) {
    const base64 = value.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
    const binary = atob(padded);
    return Uint8Array.from(binary, (character) => character.charCodeAt(0));
}

async function getSigningKey() {
    return crypto.subtle.importKey(
        "raw",
        getSecret(),
        { name: "HMAC", hash: "SHA-256" },
        false,
        ["sign", "verify"],
    );
}

export async function createSessionToken(user) {
    const payload = {
        sub: String(user.id),
        role: user.type,
        exp: Math.floor(Date.now() / 1000) + SESSION_MAX_AGE_SECONDS,
    };
    const encodedPayload = encodeBase64Url(encoder.encode(JSON.stringify(payload)));
    const signature = await crypto.subtle.sign(
        "HMAC",
        await getSigningKey(),
        encoder.encode(encodedPayload),
    );

    return `${encodedPayload}.${encodeBase64Url(new Uint8Array(signature))}`;
}

export async function verifySessionToken(token) {
    if (!token || typeof token !== "string") {
        return null;
    }

    try {
        const [encodedPayload, encodedSignature, extra] = token.split(".");
        if (!encodedPayload || !encodedSignature || extra) {
            return null;
        }

        const valid = await crypto.subtle.verify(
            "HMAC",
            await getSigningKey(),
            decodeBase64Url(encodedSignature),
            encoder.encode(encodedPayload),
        );
        if (!valid) {
            return null;
        }

        const payload = JSON.parse(new TextDecoder().decode(decodeBase64Url(encodedPayload)));
        if (
            typeof payload.sub !== "string" ||
            !/^\d+$/.test(payload.sub) ||
            !["admin", "seller", "customer"].includes(payload.role) ||
            !Number.isInteger(payload.exp) ||
            payload.exp <= Math.floor(Date.now() / 1000)
        ) {
            return null;
        }

        return { id: payload.sub, role: payload.role };
    } catch {
        return null;
    }
}

export async function getSession(request) {
    const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
    return verifySessionToken(token);
}

export async function setSessionCookie(response, user) {
    response.cookies.set(SESSION_COOKIE_NAME, await createSessionToken(user), {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        path: "/",
        maxAge: SESSION_MAX_AGE_SECONDS,
    });
    return response;
}

export function sanitizeUser(user) {
    if (!user) {
        return user;
    }
    const safeUser = { ...user };
    delete safeUser.password;
    delete safeUser.verificationToken;
    delete safeUser.tokenExpiresAt;
    return safeUser;
}
