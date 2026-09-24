import { auth } from "@/auth";
import { NextRequest, NextResponse } from "next/server";

const API_URL = process.env.API_URL || "http://localhost:8080";

async function handleProxy(
  req: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  const session = await auth();

  if (!session?.accessToken) {
    return NextResponse.json(
      { error: "Unauthorized: Please sign in." },
      { status: 401 }
    );
  }

  const resolvedParams = await context.params;
  const pathSegment = resolvedParams.path ? resolvedParams.path.join("/") : "";
  const searchParams = req.nextUrl.search;
  const targetUrl = `${API_URL}/${pathSegment}${searchParams}`;

  const headers = new Headers();
  headers.set("Authorization", `Bearer ${session.accessToken}`);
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
    const message =
      error instanceof Error ? error.message : "Proxy request failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export const GET = handleProxy;
export const POST = handleProxy;
export const PUT = handleProxy;
export const PATCH = handleProxy;
export const DELETE = handleProxy;
