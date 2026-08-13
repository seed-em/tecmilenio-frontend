"use client";

import { useEffect, useRef, useState } from "react";
import { Tabs, Breadcrumb } from "./ui";
import type { TabItem, AccordionItem } from "./ui";

export interface AnchorMenuSection {
  id: string;
  label: string;
  items: AccordionItem[];
  infoSection?: React.ReactNode; // Sección de información opcional (Duración, Fechas, etc.)
}

export interface AnchorMenuProps {
  sections: AnchorMenuSection[];
  defaultActiveSection?: string;
  className?: string;
  stickyTabs?: boolean; // Si los tabs deben ser sticky
  topInfoSection?: React.ReactNode; // Información global que va antes de todas las secciones
  showBreadcrumb?: boolean; // Mostrar breadcrumb dentro del AnchorMenu
  backgroundColor?: string;
}

export default function AnchorMenu({
  sections,
  defaultActiveSection,
  className,
  stickyTabs = true,
  topInfoSection,
  showBreadcrumb = true,
  backgroundColor,
}: AnchorMenuProps) {
  const [activeSection, setActiveSection] = useState<string>(
    defaultActiveSection ?? sections[0]?.id ?? ""
  );
  const stickyRef = useRef<HTMLDivElement | null>(null);
  const tabsRef = useRef<HTMLDivElement | null>(null);
  const [tabsStuck, setTabsStuck] = useState(false);
  const [tabsHeight, setTabsHeight] = useState(0);

  // Convertir sections a TabItems
  const tabItems: TabItem[] = sections.map((section) => ({
    id: section.id,
    label: section.label,
  }));

  // Detectar qué sección está visible en el viewport (Intersection Observer)
  useEffect(() => {
    const observerOptions = {
      root: null,
      rootMargin: "-20% 0px -70% 0px", // Activa cuando está en el 20% superior del viewport
      threshold: 0,
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const sectionId = entry.target.id;
          setActiveSection(sectionId);
        }
      });
    }, observerOptions);

    // Observar cada sección
    sections.forEach((section) => {
      const element = document.getElementById(section.id);
      if (element) {
        observer.observe(element);
      }
    });

    return () => {
      observer.disconnect();
    };
  }, [sections]);

  // Notificar cuando los tabs quedan pegados bajo el header
  useEffect(() => {
    let ticking = false;
    const HEADER_OFFSET = 72; // px
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const top = stickyRef.current?.getBoundingClientRect().top ?? Infinity;
        const stuck = top <= HEADER_OFFSET + 0.5;
        if (stuck !== tabsStuck) {
          setTabsStuck(stuck);
          window.dispatchEvent(
            new CustomEvent("anchorTabsStickChange", { detail: { stuck } })
          );
        }
        ticking = false;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    // inicial
    onScroll();
    return () => {
      window.removeEventListener("scroll", onScroll as EventListener);
      window.removeEventListener("resize", onScroll as EventListener);
    };
  }, [tabsStuck]);

  useEffect(() => {
    const el = tabsRef.current;
    if (!el) return;

    const update = () => {
      setTabsHeight(el.getBoundingClientRect().height);
    };

    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);

    return () => {
      ro.disconnect();
    };
  }, []);

  return (
    <section className={className}>
      {/* Tabs con scroll anchor */}
      <div
        ref={stickyRef}
        className={!stickyTabs ? "" : tabsStuck ? "mb-0" : "sticky top-[72px] z-40 mb-0"}
        style={stickyTabs && tabsStuck ? { height: tabsHeight } : undefined}
      >
        <div
          ref={tabsRef}
          className={
            !stickyTabs
              ? ""
              : tabsStuck
              ? "fixed top-[72px] left-0 right-0 z-40"
              : ""
          }
        >
          <Tabs
            items={tabItems}
            defaultActiveId={activeSection}
            onChange={setActiveSection}
            variant="scroll-anchor"
            backgroundColor={backgroundColor}
          />
        </div>
      </div>

      {/* Breadcrumb - Debajo de los tabs (solo cliente) */}
      {showBreadcrumb && (
        <div className="mb-6">
          <Breadcrumb />
        </div>
      )}

      {/* Información global que va ANTES de todas las secciones */}
      {topInfoSection && (
        <div className="w-full max-w-content mx-auto">
          {topInfoSection}
        </div>
      )}
    </section>
  );
}
