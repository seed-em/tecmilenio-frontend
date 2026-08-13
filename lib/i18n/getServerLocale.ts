import { cookies } from "next/headers";

/**
 * Obtiene el idioma actual desde la cookie del servidor.
 * Útil para Server Components y Server Actions.
 * 
 * @returns El idioma actual ('en' o 'es'), por defecto 'es'
 */
export async function getServerLocale(): Promise<'en' | 'es'> {
  const cookieStore = await cookies();
  const localeCookie = cookieStore.get('geo-locale')?.value;
  return (localeCookie === 'en' || localeCookie === 'es') ? localeCookie : 'es';
}
