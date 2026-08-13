import Header from "@/components/Header";
import FloatingContactButton from "@/components/FloatingContactButton";
import { getHeader } from "@/services/header";
import { headers } from "next/headers";
export const dynamic = 'force-dynamic';
export default async function HeaderServer() {
  const h = await headers();
  const cookieHeader = h.get('cookie') || '';
  const match = cookieHeader.match(/(?:^|;\s*)geo-locale=([^;]+)/);
  const cookieLang = (match?.[1] as 'en' | 'es' | undefined);
  const lang: 'en' | 'es' = cookieLang === 'en' ? 'en' : 'es';
  const data = await getHeader(lang, { cache: 'no-store' });
  return (
    <>
      <Header initialData={data} />
      <FloatingContactButton
        floatingButtons={data.floatingButtons}
        contactCta={data.floatingContactCta}
      />
    </>
  );
}
