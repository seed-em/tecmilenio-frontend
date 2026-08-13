import Footer from "@/components/Footer";
import { getFooter } from "@/services/footer";
import { headers } from "next/headers";
export const dynamic = 'force-dynamic';
export default async function FooterServer() {
  const h = await headers();
  const cookieHeader = h.get('cookie') || '';
  const match = cookieHeader.match(/(?:^|;\s*)geo-locale=([^;]+)/);
  const cookieLang = (match?.[1] as 'en' | 'es' | undefined);
  const lang: 'en' | 'es' = cookieLang === 'en' ? 'en' : 'es';
  const data = await getFooter(lang);
  return <Footer initialData={data} />;
}
