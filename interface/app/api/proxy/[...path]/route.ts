import { auth } from "@/auth";
import { getToken } from "next-auth/jwt";
import { NextRequest, NextResponse } from "next/server";

const API_URL = (
  process.env.API_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:8080"
).replace(/\/+$/, "");

const PUBLIC_PATH_PREFIXES = [
  "api/users/forgot-password",
  "api/users/reset-password",
  "api/users/login",
  "users/forgot-password",
  "users/reset-password",
  "users/login",
  "health",
];

function isPublicPath(pathSegment: string): boolean {
  return PUBLIC_PATH_PREFIXES.some(
    (prefix) => pathSegment === prefix || pathSegment.startsWith(`${prefix}/`)
  );
}

async function getAccessToken(req: NextRequest): Promise<string | undefined> {
  // 1. Try auth() from NextAuth v5 (works across HTTP and HTTPS automatically)
  try {
    const session = await auth();
    if (session?.accessToken) {
      return session.accessToken;
    }
  } catch (err) {
    console.warn("auth() session lookup failed, trying token fallback:", err);
  }

  // 2. Fallback to getToken with dynamic secureCookie detection
  const secret = process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET;
  const isHttps =
    req.nextUrl.protocol === "https:" ||
    req.headers.get("x-forwarded-proto") === "https" ||
    req.headers.get("referer")?.startsWith("https://") ||
    process.env.NODE_ENV === "production";

  // Try standard getToken with detected protocol
  try {
    const token = await getToken({
      req,
      secret,
      secureCookie: isHttps,
    });
    if (token?.accessToken) {
      return token.accessToken as string;
    }
  } catch {}

  // Try standard getToken with opposite secureCookie setting (in case reverse proxy header is missing)
  try {
    const token = await getToken({
      req,
      secret,
      secureCookie: !isHttps,
    });
    if (token?.accessToken) {
      return token.accessToken as string;
    }
  } catch {}

  // Try explicit cookie names used by Auth.js v5 and NextAuth v4
  const cookieNames = [
    "__Secure-authjs.session-token",
    "authjs.session-token",
    "__Secure-next-auth.session-token",
    "next-auth.session-token",
  ];

  for (const cookieName of cookieNames) {
    try {
      const token = await getToken({
        req,
        secret,
        cookieName,
        secureCookie: cookieName.startsWith("__Secure-"),
      });
      if (token?.accessToken) {
        return token.accessToken as string;
      }
    } catch {}
  }

  return undefined;
}

async function handleProxy(
  req: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  const resolvedParams = await context.params;
  const pathSegment = resolvedParams.path ? resolvedParams.path.join("/") : "";
  const isPublic = isPublicPath(pathSegment);

  const accessToken = await getAccessToken(req);

  if (!accessToken && !isPublic) {
    return NextResponse.json(
      { error: "Unauthorized: Please sign in." },
      { status: 401 }
    );
  }

  const searchParams = req.nextUrl.search;
  const cleanPathSegment = pathSegment.replace(/^\/+/, "");
  const targetUrl = `${API_URL}/${cleanPathSegment}${searchParams}`;

  const headers = new Headers();
  if (accessToken) {
    headers.set("Authorization", `Bearer ${accessToken}`);
  }
  const contentType = req.headers.get("content-type");
  if (contentType) {
    headers.set("Content-Type", contentType);
  }

  let body: BodyInit | undefined = undefined;
  if (["POST", "PUT", "PATCH"].includes(req.method)) {
    const text = await req.text();
    if (text) {
      body = text;
    }
  }

  try {
    const backendRes = await fetch(targetUrl, {
      method: req.method,
      headers,
      body,
      signal: AbortSignal.timeout(10_000),
    });

    const responseContentType = backendRes.headers.get("content-type");
    if (
      responseContentType &&
      responseContentType.includes("application/json")
    ) {
      const data = await backendRes.json();
      return NextResponse.json(data, { status: backendRes.status });
    }

    const text = await backendRes.text();
    return new NextResponse(text, {
      status: backendRes.status,
      headers: {
        "content-type": responseContentType || "text/plain",
      },
    });
  } catch (error) {
    console.error("Proxy error:", error);
    return NextResponse.json(
      { error: "Service unavailable or request timed out" },
      { status: 502 }
    );
  }
}

export const GET = handleProxy;
export const POST = handleProxy;
export const PUT = handleProxy;
export const PATCH = handleProxy;
export const DELETE = handleProxy;
