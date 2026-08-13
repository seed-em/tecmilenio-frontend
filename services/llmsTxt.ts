import { ApiError } from "@/services/apiUrl";

const getBackendBaseUrl = (): string => {
  const base = process.env.NEXT_PUBLIC_SERVER_URL;
  if (!base) throw new Error("NEXT_PUBLIC_SERVER_URL is not defined");
  return base.endsWith("/") ? base.slice(0, -1) : base;
};

export const GET = async (): Promise<Response> => {
  const base = getBackendBaseUrl();
  const url = `${base}/llms.txt`;

  let body: string;
  let status = 200;
  try {
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) {
      const txt = await res.text().catch(() => "");
      if (res.status === 404) {
        status = 404;
        body = txt;
      } else {
        throw new ApiError(`Request failed with status ${res.status}`, res.status, url, txt);
      }
    } else {
      body = await res.text();
    }
  } catch {
    body = "";
  }

  return new Response(body || "", {
    status,
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "cache-control": "no-store",
    },
  });
};
