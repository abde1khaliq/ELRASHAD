import { auth } from "@/auth";

const API_URL = (
  process.env.API_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:8080"
).replace(/\/+$/, "");

export interface ProxyResponse<T = unknown> {
  data: T | null;
  error: string | null;
  status: number;
}

/**
 * Server-side authenticated proxy to make calls to the Go backend API.
 * Automatically injects the JWT access token from the active NextAuth session.
 *
 * @param path - API path (e.g. "/api/users/profile" or "/api/attendance")
 * @param init - standard RequestInit options
 */
export async function proxyFetch<T = unknown>(
  path: string,
  init: RequestInit = {}
): Promise<ProxyResponse<T>> {
  const session = await auth();

  if (!session?.user) {
    return {
      data: null,
      error: "Unauthorized: No valid session found",
      status: 401,
    };
  }

  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  const url = `${API_URL}${cleanPath}`;

  const headers = new Headers(init.headers || {});
  if (session?.accessToken) {
    headers.set("Authorization", `Bearer ${session.accessToken}`);
  }
  if (!headers.has("Content-Type") && !(init.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }

  try {
    const response = await fetch(url, {
      ...init,
      headers,
    });

    const contentType = response.headers.get("content-type");
    let responseData: unknown = null;

    if (contentType && contentType.includes("application/json")) {
      responseData = await response.json();
    } else {
      responseData = await response.text();
    }

    if (!response.ok) {
      const errorMessage =
        (typeof responseData === "object" && responseData !== null && "error" in responseData)
          ? String((responseData as { error: unknown }).error)
          : response.statusText || `Request failed with status ${response.status}`;

      return {
        data: null,
        error: errorMessage,
        status: response.status,
      };
    }

    return {
      data: responseData as T,
      error: null,
      status: response.status,
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Network error occurred";
    return {
      data: null,
      error: message,
      status: 500,
    };
  }
}
