import { getToken } from "next-auth/jwt";
import { NextRequest, NextResponse } from "next/server";

const API_URL = process.env.API_URL || "http://localhost:8080";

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

async function handleProxy(
  req: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  const resolvedParams = await context.params;
  const pathSegment = resolvedParams.path ? resolvedParams.path.join("/") : "";
  const isPublic = isPublicPath(pathSegment);

  const token = await getToken({
    req,
    secret: process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET,
  });

  const accessToken = token?.accessToken as string | undefined;

  if (!accessToken && !isPublic) {
    return NextResponse.json(
      { error: "Unauthorized: Please sign in." },
      { status: 401 }
    );
  }

  const searchParams = req.nextUrl.search;
  const targetUrl = `${API_URL}/${pathSegment}${searchParams}`;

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
