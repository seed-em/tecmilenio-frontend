import { NextRequest, NextResponse } from "next/server";

function sanitizeFileName(name: string): string {
  return name.replace(/[\r\n"\\]/g, "").trim();
}

function filenameFromUrl(url: string): string {
  try {
    const u = new URL(url);
    const last = u.pathname.split("/").filter(Boolean).pop();
    if (last) return decodeURIComponent(last);
  } catch {
    const path = url.split("?")[0].split("#")[0];
    const last = path.split("/").filter(Boolean).pop();
    if (last) {
      try {
        return decodeURIComponent(last);
      } catch {
        return last;
      }
    }
  }
  return "download";
}

function filenameFromContentDisposition(header: string | null): string | undefined {
  if (!header) return undefined;
  const starMatch = header.match(/filename\*\s*=\s*(?:UTF-8|utf-8)''([^;]+)/i);
  if (starMatch?.[1]) {
    try {
      return decodeURIComponent(starMatch[1]);
    } catch {
      return starMatch[1];
    }
  }
  const match = header.match(/filename\s*=\s*"?([^";]+)"?/i);
  return match?.[1];
}

export async function GET(request: NextRequest) {
  const url = request.nextUrl.searchParams.get("url");
  const nameParam = request.nextUrl.searchParams.get("name");
  if (!url) return new NextResponse("Missing url parameter", { status: 400 });

  try {
    const upstream = await fetch(url, { cache: "no-store" });
    if (!upstream.ok) {
      return new NextResponse("File not found", { status: upstream.status });
    }

    const contentType =
      upstream.headers.get("content-type") || "application/octet-stream";

    const fileName = sanitizeFileName(
      nameParam ||
      filenameFromContentDisposition(upstream.headers.get("content-disposition")) ||
      filenameFromUrl(url) ||
      "download"
    );

    const encoded = encodeURIComponent(fileName);

    return new NextResponse(upstream.body, {
      headers: {
        "Content-Type": contentType,
        "Content-Disposition": `attachment; filename="${fileName}"; filename*=UTF-8''${encoded}`,
        "Cache-Control": "public, max-age=86400",
      },
    });
  } catch {
    return new NextResponse("Failed to fetch file", { status: 502 });
  }
}
