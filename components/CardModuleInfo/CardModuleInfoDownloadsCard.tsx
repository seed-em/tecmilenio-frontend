"use client";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type CMSPayload = any;

import SafeHtml from "@/components/ui/SafeHtml";

export interface CardModuleInfoDownloadsCardProps {
  payload: CMSPayload;
}

const getFirstValue = (field: CMSPayload): string | undefined => {
  const arr = field?.data;
  if (Array.isArray(arr) && arr[0] && typeof arr[0].value === "string") {
    return arr[0].value as string;
  }
  return undefined;
};

const getFirstEntityFileUri = (field: CMSPayload): string | undefined => {
  const data = field?.data;
  if (!data || typeof data !== "object") return undefined;
  const firstKey = Object.keys(data)[0];
  const file = firstKey ? (data as Record<string, CMSPayload>)[firstKey]?.file : undefined;
  const uri = file?.uri;
  return typeof uri === "string" ? uri : undefined;
};

const toAbsoluteUrl = (uri?: string): string | undefined => {
  if (!uri) return undefined;
  const base = (process.env.NEXT_PUBLIC_SERVER_URL || "").replace(/\/$/, "");
  const path = uri.startsWith("/") ? uri : `/${uri}`;
  return `${base}${path}`;
};

export default function CardModuleInfoDownloadsCard({ payload }: CardModuleInfoDownloadsCardProps) {
  const data = payload?.data || {};

  const titleText = getFirstValue(data.field_title_card) || "";
  const descriptionHtml = getFirstValue(data.field_description_card) || "";

  const linksArr = Array.isArray(data.field_files_links?.data) ? data.field_files_links.data : [];
  const links = (linksArr || [])
    .map((l: CMSPayload) => {
      const ld = l?.data || {};
      const text = getFirstValue(ld.field_texto_de_link) || "";
      if (!text) return null;
      const href = toAbsoluteUrl(getFirstEntityFileUri(ld.field_download_file));
      if (!href) return null;
      return {
        key: typeof l?.id === "string" || typeof l?.id === "number" ? String(l.id) : text,
        text,
        href,
      };
    })
    .filter(Boolean) as Array<{ key: string; text: string; href: string }>;

  if (!titleText && !descriptionHtml && links.length === 0) return null;

  return (
    <section className="w-full">
      <div className="w-full max-w-content mx-auto px-4 lg:px-10">
        <div className="flex flex-col">
          {titleText ? (
            <h2 className="text-verde-master-dark-500 font-extrabold leading-tight max-w-[690px] w-full px-0 py-0 mb-4 lg:mb-0 lg:px-8 lg:py-6">
              {titleText}
            </h2>
          ) : null}

          {descriptionHtml ? (
            <SafeHtml
              html={descriptionHtml}
              className="text-verde-master-dark-500 text-base lg:text-lg w-full px-0 lg:px-8 py-0 lg:py-4"
              style={{ fontFamily: "var(--font-mulish)" }}
            />
          ) : null}

          {links.length > 0 ? (
            <div className="mt-4 lg:mt-6 px-0 lg:px-8">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-y-2 lg:gap-x-6">
                {links.map((l) => (
                  <div key={l.key} className="flex items-center px-3 py-[14px]">
                    <a
                      href={l.href}
                      download
                      title={l.text}
                      className="font-bold text-verde-master-dark-500 hover:text-verde-master-medium-500 hover:underline transition-colors line-clamp-1 h-auto"
                    >
                      {l.text}
                    </a>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
