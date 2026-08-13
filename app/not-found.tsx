import ContentPageRenderer from "@/services/components/ContentPageRenderer";
import getContentPage from "@/services/contentPage";
import { cookies, headers } from "next/headers";
import HeroNotFound from "@/components/HeroNotFound";
import CallToAction from "@/components/PreFooter";

export default async function NotFoundRoute() {
  const cookieStore = await cookies();
  const cookieLocale = cookieStore.get("geo-locale")?.value;
  const hdrs = await headers();
  const accept = hdrs.get("accept-language") || "";
  const lang: "es" | "en" = cookieLocale === "en" || cookieLocale === "es" ? cookieLocale : /^en/i.test(accept) ? "en" : "es";

  let prefetchedNode: unknown | null = null;
  try {
    const nodes = await getContentPage({ title: "404", type: "error_page", lang });
    prefetchedNode = Array.isArray(nodes) && nodes.length > 0 ? nodes[0] : null;
  } catch {
    prefetchedNode = null;
  }

  return (
    <>
      {prefetchedNode ? (
        <ContentPageRenderer title="404" type="error_page" lang={lang} prefetchedNode={prefetchedNode} />
      ) : (
        <>
          <HeroNotFound />
          <CallToAction />
        </>
      )}
    </>
  );
}
