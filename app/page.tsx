import type { Metadata } from "next";
import { buildMetadata, mergeBackendMetatagsIntoMetadata } from "@/lib/seo";
import ContentPageRenderer from "@/services/components/ContentPageRenderer";
import getContentPage from "@/services/contentPage";
import { ApiError } from "@/services/apiUrl";
import { buildJsonLdForPage } from "@/lib/seo/jsonLd";
import { getFooter } from "@/services/footer";
import JsonLd from "@/components/JsonLd";

const getSiteUrl = async (): Promise<string> => {
  const envUrl = process.env.NEXT_PUBLIC_SITE_URL;
  if (envUrl && /^https?:\/\//i.test(envUrl)) return envUrl.replace(/\/$/, "");
  return "https://www.tecmilenio.mx";
};

export async function generateMetadata(): Promise<Metadata> {
  const siteUrl = await getSiteUrl();

  const base = buildMetadata({
    title: "Inicio",
    description:
      "Tecmilenio: programas educativos, bienestar y tecnología para impulsar tu propósito. Descubre oferta académica, becas y vida estudiantil.",
    url: `${siteUrl}/`,
    locale: "es",
    alternates: {
      es: `${siteUrl}/es`,
      en: `${siteUrl}/en`,
    },
  });

  try {
    const nodes = await getContentPage({ title: "home", type: "home", lang: "es" });
    const node0 = Array.isArray(nodes) ? nodes[0] : null;
    const rawMetatags = (node0 as unknown as { metatags?: unknown } | null)?.metatags;
    return mergeBackendMetatagsIntoMetadata(base, rawMetatags);
  } catch {
    return base;
  }
}

export default async function Home() {
  const siteUrl = await getSiteUrl();
  let node: unknown = null;
  try {
    const nodes = await getContentPage({ title: "home", type: "home", lang: "es" });
    if (Array.isArray(nodes) && nodes.length > 0) node = nodes[0];
  } catch (err) {
    if (err instanceof ApiError && (err.status === 0 || err.status >= 500)) {
      throw err;
    }
  }

  let footer = null;
  try {
    footer = await getFooter("es");
  } catch {
    footer = null;
  }

  const jsonLd = buildJsonLdForPage({
    type: "home",
    lang: "es",
    siteUrl,
    url: `${siteUrl}/es`,
    title: "home",
    node,
    footer,
  });

  return (
    <>
      <JsonLd data={jsonLd} />
      <ContentPageRenderer title="home" type="home" lang="es" prefetchedNode={node ?? undefined} />
    </>
  );
}
