"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import { useGeoLocale } from "@/lib/i18n/useGeoLocale";
import BreadcrumbSkeleton from "@/components/skeleton/BreadcrumbSkeleton";
import { apiUrl, fetchJson } from "@/services/apiUrl";
import type { HierarchyApiResponse, HierarchyItem } from "@/services/hierarchy";

interface BreadcrumbItem {
  label: string;
  href: string;
}

export interface BreadcrumbProps {
  className?: string;
}

const slugToTitle = (slug: string): string =>
  slug
    .split("-")
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");

export default function Breadcrumb({ className = "" }: BreadcrumbProps) {
  const pathname = usePathname();
  const { locale } = useGeoLocale();
  const lang = locale === "en" ? "en" : "es";
  const [mounted, setMounted] = useState(false);
  const [hierarchyItems, setHierarchyItems] = useState<HierarchyItem[] | null>(null);

  // Solo renderizar después de montar en el cliente
  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    let cancelled = false;

    const run = async () => {
      try {
        const url = apiUrl("/api/hierarchy", { lang, items_per_page: 500 });
        const res = await fetchJson<HierarchyApiResponse>(url, { cache: "no-store" });
        const items = Array.isArray(res?.content) ? res.content : [];
        if (!cancelled) {
          setHierarchyItems(items);
        }
      } catch {
        if (!cancelled) {
          setHierarchyItems([]);
        }
      }
    };

    run();
    return () => {
      cancelled = true;
    };
  }, [lang]);

  // Generar breadcrumb items basados en la ruta actual
  const generateBreadcrumbs = (): BreadcrumbItem[] => {
    const items: BreadcrumbItem[] = [{ label: lang === "en" ? "Home" : "Inicio", href: `/${lang}` }];

    const pathWithoutLocale = pathname.replace(/^\/(en|es)(?=\/|$)/, "") || "/";

    // Prefer dynamic hierarchy labels when available
    if (hierarchyItems && hierarchyItems.length > 0) {
      const byId = new Map<string, HierarchyItem>();
      hierarchyItems.forEach((it) => byId.set(String(it.id), it));

      const current = hierarchyItems.find((it) => it.full_url === pathWithoutLocale);
      if (current) {
        const chain: HierarchyItem[] = [];
        let cursor: HierarchyItem | undefined = current;
        const seen = new Set<string>();

        while (cursor && !seen.has(String(cursor.id))) {
          chain.push(cursor);
          seen.add(String(cursor.id));
          const parentId: string | undefined = cursor.parent_page?.id;
          cursor = parentId ? byId.get(String(parentId)) : undefined;
        }

        chain.reverse().forEach((node) => {
          items.push({
            label: String(node.title || "").trim(),
            href: `/${lang}${node.full_url}`,
          });
        });

        return items;
      }
    }

    // Dividir la ruta en segmentos y filtrar "es" y "en"
    const segments = pathname.split("/").filter((seg) => seg && seg !== "es" && seg !== "en");

    // Construir breadcrumbs acumulativamente
    let currentPath = "";
    segments.forEach((segment) => {
      currentPath += `/${segment}`;
      
      // Determinar el label
      const label = slugToTitle(segment);
      
      items.push({
        label,
        href: `/${lang}${currentPath}`,
      });
    });

    return items;
  };

  const breadcrumbs = generateBreadcrumbs();

  // No renderizar hasta que esté montado (evita hydration mismatch)
  if (!mounted) {
    return <BreadcrumbSkeleton className={className} />;
  }

  if (hierarchyItems === null) {
    return <BreadcrumbSkeleton className={className} />;
  }

  // No mostrar breadcrumb si estamos en la home
  if (pathname === "/") {
    return null;
  }

  return (
    <nav
      aria-label="Breadcrumb"
      className={`w-full ${className}`}
    >
      <div className="w-full max-w-content mx-auto px-4 lg:px-10 py-4 lg:py-6">
        {/* Scroll horizontal en mobile */}
        <div className="overflow-x-auto lg:overflow-x-visible scrollbar-hide">
          <ol className="flex items-center gap-2 flex-nowrap lg:flex-wrap min-w-max lg:min-w-0">
            {breadcrumbs.map((item, index) => {
              const isLast = index === breadcrumbs.length - 1;

              return (
                <li 
                  key={item.href} 
                  className="flex items-center gap-2 group whitespace-nowrap"
                >
                  {!isLast ? (
                    <>
                      <Link
                        href={item.href}
                        className="text-base text-verde-master-medium-500 group-hover:text-verde-master-dark-500 transition-colors"
                      >
                        {item.label}
                      </Link>
                      <ChevronRightIcon className="text-verde-master-medium-500 group-hover:text-verde-master-dark-500 text-xl transition-colors" />
                    </>
                  ) : (
                    <span className="text-base text-verde-master-dark-500 font-normal">
                      {item.label}
                    </span>
                  )}
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </nav>
  );
}
