import { NextRequest } from "next/server";

const ALLOWED_TARGETS: Record<string, string> = {
  degiva: "https://degivasukses.com/",
  ssm: "https://workshop-ims-web.vercel.app/dashboard",
  fnb: "https://restaurant-saas-web-sigma.vercel.app/",
  jofin: "https://money-management-jo-mobile.vercel.app/",
};

export async function GET(req: NextRequest) {
  const key = req.nextUrl.searchParams.get("key") ?? "";
  const targetUrl = ALLOWED_TARGETS[key];

  if (!targetUrl) {
    return new Response("Invalid key", { status: 400 });
  }

  const mshotsUrl = `https://s0.wp.com/mshots/v1/${encodeURIComponent(targetUrl)}?w=1200`;

  try {
    const res = await fetch(mshotsUrl, {
      redirect: "follow",
      signal: AbortSignal.timeout(4000),
      next: { revalidate: 86400 },
    });

    const contentType = res.headers.get("content-type") ?? "";
    if (!res.ok || !contentType.startsWith("image/")) {
      return new Response("Preview warming", { status: 204 });
    }

    const buf = await res.arrayBuffer();
    return new Response(buf, {
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800",
      },
    });
  } catch {
    return new Response("Unavailable", { status: 204 });
  }
}
