import type { JsonLdValue } from "@/lib/seo/jsonLd";

type Props = {
  data: JsonLdValue | JsonLdValue[];
};

export default function JsonLd({ data }: Props) {
  const list = Array.isArray(data) ? data : [data];
  if (!list.length) return null;
  return (
    <>
      {list.map((obj, idx) => (
        <script
          key={`jsonld-${idx}`}
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(obj).replace(/</g, "\\u003c"),
          }}
        />
      ))}
    </>
  );
}
