import { createFileRoute } from "@tanstack/react-router";
import { createServerOnlyFn } from "@tanstack/react-start";

// The route file is part of the client route tree. The photo read has to live
// in a server-only function, or the production client build refuses the import.
const serveMedia = createServerOnlyFn(async (request: Request) => {
  const { readMedia } = await import("../lib/media.server");
  const id = new URL(request.url).pathname.split("/").filter(Boolean).pop() ?? "";
  const media = await readMedia(id);
  if (!media) return new Response("Not found", { status: 404 });
  const body = new Blob([new Uint8Array(media.bytes)]);
  return new Response(body, {
    headers: {
      "Content-Type": media.mime,
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
});

export const Route = createFileRoute("/media/$id")({
  server: {
    handlers: {
      GET: async ({ request }: { request: Request }) => serveMedia(request),
    },
  },
} as never);
