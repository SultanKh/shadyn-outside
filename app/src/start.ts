import { createStart, createMiddleware } from "@tanstack/react-start";

import { renderErrorPage } from "./lib/error-page";

const errorMiddleware = createMiddleware().server(async ({ next }) => {
  try {
    return await next();
  } catch (error) {
    if (error != null && typeof error === "object" && "statusCode" in error) {
      throw error;
    }
    console.error(error);
    return new Response(renderErrorPage(), {
      status: 500,
      headers: { "content-type": "text/html; charset=utf-8" },
    });
  }
});

const privateAdmin = createMiddleware().server(async ({ next, pathname }) => {
  const result = await next();
  if (result instanceof Response) return result;
  if (pathname === "/admin" || pathname.startsWith("/api/admin")) {
    try {
      result.response.headers.set("Cache-Control", "no-store");
      result.response.headers.set("X-Robots-Tag", "noindex, nofollow");
    } catch {
      const headers = new Headers(result.response.headers);
      headers.set("Cache-Control", "no-store");
      headers.set("X-Robots-Tag", "noindex, nofollow");
      result.response = new Response(result.response.body, {
        status: result.response.status,
        statusText: result.response.statusText,
        headers,
      });
    }
  }
  return result;
});

export const startInstance = createStart(() => ({
  requestMiddleware: [privateAdmin, errorMiddleware],
}));
