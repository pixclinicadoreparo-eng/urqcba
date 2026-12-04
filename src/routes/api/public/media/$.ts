import { createFileRoute } from "@tanstack/react-router";
import { isMediaPath } from "@/lib/media";

const MEDIA_HEADERS = {
  "Cache-Control": "public, max-age=31536000, immutable",
} as const;

async function downloadFromBucket(path: string) {
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) return null;
  try {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data, error } = await supabaseAdmin.storage.from("media").download(path);
    if (error || !data) return null;
    return new Response(data, {
      headers: {
        "Content-Type": data.type || "image/jpeg",
        ...MEDIA_HEADERS,
      },
    });
  } catch {
    return null;
  }
}

/** Local clones often lack SERVICE_ROLE_KEY; mirror production media so the store still loads. */
async function proxyFromProduction(path: string) {
  const origin = (process.env.MEDIA_PROXY_ORIGIN || "https://urquizatech.lovable.app").replace(/\/+$/, "");
  const upstream = await fetch(`${origin}/api/public/media/${path}`);
  if (!upstream.ok || !upstream.body) return null;
  return new Response(upstream.body, {
    headers: {
      "Content-Type": upstream.headers.get("Content-Type") || "image/jpeg",
      ...MEDIA_HEADERS,
    },
  });
}

// Serves product photos and game covers from the private "media" bucket.
// Read-only, and only for paths the panel's uploader generates.
export const Route = createFileRoute("/api/public/media/$")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const path = params._splat ?? "";
        if (!isMediaPath(path)) return new Response("Not found", { status: 404 });
        return (
          (await downloadFromBucket(path)) ??
          (await proxyFromProduction(path)) ??
          new Response("Not found", { status: 404 })
        );
      },
    },
  },
});
