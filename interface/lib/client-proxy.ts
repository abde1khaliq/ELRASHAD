"use client";

export interface ClientProxyResponse<T = unknown> {
  data: T | null;
  error: string | null;
  status: number;
}

/**
 * Client-side API caller that routes through the Next.js /api/proxy endpoint.
 * This securely forwards requests to the Go backend API with session JWT attached.
 *
 * @param path - API path (e.g. "api/users" or "/api/users")
 * @param init - fetch options
 */
export async function clientProxy<T = unknown>(
  path: string,
  init: RequestInit = {}
): Promise<ClientProxyResponse<T>> {
  const cleanPath = path.startsWith("/") ? path.slice(1) : path;
  const url = `/api/proxy/${cleanPath}`;

  try {
    const res = await fetch(url, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        ...init.headers,
      },
    });

    const contentType = res.headers.get("content-type");
    let responseData: unknown = null;

    if (contentType && contentType.includes("application/json")) {
      responseData = await res.json();
    } else {
      responseData = await res.text();
    }

    if (!res.ok) {
      const errorMessage =
        (typeof responseData === "object" && responseData !== null && "error" in responseData)
          ? String((responseData as { error: unknown }).error)
          : res.statusText || `Request failed with status ${res.status}`;

      return {
        data: null,
        error: errorMessage,
        status: res.status,
      };
    }

    return {
      data: responseData as T,
      error: null,
      status: res.status,
    };
  } catch (error) {
    return {
      data: null,
      error: error instanceof Error ? error.message : "Network error occurred",
      status: 500,
    };
  }
}
