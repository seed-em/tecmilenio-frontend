"use client";

import { useEffect, useState } from "react";
import ArrowDownwardIcon from "@mui/icons-material/ArrowDownward";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import Button from "@/components/ui/Button";
import { useAccordionState } from "./useAccordionState";

export interface AccordionTabItem {
  id: string;
  label: string;
  content: React.ReactNode;
}

export interface AccordionItem {
  id: string;
  title: string; // Título del acordeón
  content?: React.ReactNode; // Contenido simple
  tabs?: AccordionTabItem[]; // O tabs si es un acordeón con pestañas
  defaultOpen?: boolean;
  background?: string; // Clase Tailwind para el fondo del contenido
  backgroundColor?: string; // Color inline para soportar valores dinámicos (hex del backend)
  hideHeader?: boolean; // ocultar header y flecha
  wrapperBorder?: 'y' | 'b' | 'none'; // controlar bordes del wrapper
  action?: { text: string; href: string };
}

export interface AccordionProps {
  items: AccordionItem[];
  allowMultiple?: boolean; // Permite múltiples acordeones abiertos
  className?: string;
  titleClassName?: string;
  contentClassName?: string;
  sectionTitle?: string; // Título de la sección (siempre visible)
  action?: { text: string; href: string };
}

function classNames(...parts: Array<string | false | undefined>) {
  return parts.filter(Boolean).join(" ");
}

type LegacyMediaQueryList = MediaQueryList & {
  addListener?: (listener: (this: MediaQueryList, ev: MediaQueryListEvent) => void) => void;
  removeListener?: (listener: (this: MediaQueryList, ev: MediaQueryListEvent) => void) => void;
};

interface AccordionNoTitleBgItemProps {
  item: AccordionItem;
  openItems: Set<string>;
  activeTabPerAccordion: Record<string, string>;
  enableHoverOpen: boolean;
  openItem: (id: string) => void;
  closeItem: (id: string) => void;
  toggleItem: (id: string) => void;
  setActiveTab: (accordionId: string, tabId: string) => void;
  titleClassName?: string;
  contentClassName?: string;
  action?: { text: string; href: string };
}

const AccordionActionButton = ({
  href,
  text,
  isOpen,
}: {
  href: string;
  text: string;
  isOpen: boolean;
}) => (
  <div
    className="absolute top-1/2 -translate-y-1/2 right-4 lg:right-8"
    onClick={(e) => {
      e.stopPropagation();
    }}
    onMouseDown={(e) => {
      e.stopPropagation();
    }}
    onPointerDown={(e) => {
      e.stopPropagation();
    }}
  >
    {isOpen ? (
      <Button
        href={href}
        segment="professional"
        variant="primary"
        iconRight={<ArrowForwardIcon style={{ fontSize: 24 }} />}
        iconCircleClassName="w-12 h-12"
        textClassName="hidden lg:block"
      >
        {text}
      </Button>
    ) : (
      <Button
        href={href}
        segment="professional"
        variant="outline-inverse"
        className="gap-3"
        textClassName="!text-verde-master-dark-500 !ml-0 !px-0 !py-0 font-bold group-hover:!text-verde-master-medium-500 hidden lg:block"
        iconCircleClassName="!border-verde-master-dark-500 !text-verde-master-dark-500 !bg-transparent group-hover:!border-verde-master-medium-500 group-hover:!text-verde-master-medium-500"
        iconRight={<ArrowForwardIcon style={{ fontSize: 24 }} />}
      >
        {text}
      </Button>
    )}
  </div>
);

const AccordionArrowButton = ({
  isOpen,
  onClick,
  ariaControls,
}: {
  isOpen: boolean;
  onClick: () => void;
  ariaControls?: string;
}) => (
  <button
    type="button"
    onClick={onClick}
    className={classNames(
      "absolute top-1/2 -translate-y-1/2 cursor-pointer right-6 lg:right-8 flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center border-3 transition-all duration-300",
      isOpen
        ? "bg-verde-master-dark-500 border-verde-master-dark-500 text-blanco"
        : "bg-blanco border-verde-master-dark-500 text-verde-master-dark-500"
    )}
    aria-label={isOpen ? "Cerrar" : "Abrir"}
    aria-controls={ariaControls}
  >
    <ArrowDownwardIcon
      className={classNames(
        "text-[28px] transition-transform duration-500 ease-in-out",
        isOpen ? "rotate-180" : "rotate-0"
      )}
    />
  </button>
);

interface AccordionHeaderProps {
  item: AccordionItem;
  isOpen: boolean;
  titleClassName?: string;
  h4ClassName?: string;
  itemAction?: { text: string; href: string };
  toggleItem: (id: string) => void;
  bgClass: string;
  bgStyle?: React.CSSProperties;
}

export const AccordionHeader = ({
  item,
  isOpen,
  titleClassName,
  h4ClassName = "max-w-[197px] lg:max-w-full pr-10 lg:pr-0",
  itemAction,
  toggleItem,
  bgClass,
  bgStyle,
}: AccordionHeaderProps) => (
  <div className={classNames("relative", isOpen && bgClass)} style={isOpen ? bgStyle : undefined}>
    <button
      type="button"
      onClick={() => toggleItem(item.id)}
      className={classNames(
        "w-full cursor-pointer px-4 lg:px-8 py-6 lg:py-6 pr-20 text-left transition-all duration-200",
        titleClassName
      )}
      aria-expanded={isOpen}
      aria-controls={`content-${item.id}`}
    >
      <h4 className={classNames("text-verde-master-dark-500", h4ClassName)}>
        {item.title}
      </h4>
    </button>
    {itemAction?.href ? (
      <AccordionActionButton href={itemAction.href} text={itemAction.text} isOpen={isOpen} />
    ) : (
      <AccordionArrowButton isOpen={isOpen} onClick={() => toggleItem(item.id)} ariaControls={`content-${item.id}`} />
    )}
  </div>
);

interface AccordionTabsProps {
  item: AccordionItem;
  activeTab?: string;
  bgClass: string;
  bgStyle?: React.CSSProperties;
  roundedClass?: string;
  contentClassName?: string;
  contentExtraClassName?: string;
  setActiveTab: (accordionId: string, tabId: string) => void;
}

export const AccordionTabs = ({
  item,
  activeTab,
  bgClass,
  bgStyle,
  roundedClass,
  contentClassName,
  contentExtraClassName,
  setActiveTab,
}: AccordionTabsProps) => (
  <div className={classNames(contentClassName)}>
    <div className={classNames("flex border-b border-tono-grises-200", bgClass)} style={bgStyle}>
      {item.tabs!.map((tab) => {
        const isActiveTab = tab.id === activeTab;
        return (
          <button
            key={tab.id}
            onClick={() => setActiveTab(item.id, tab.id)}
            className={classNames(
              "px-6 py-4 font-bold text-base transition-all duration-300 border-y-4",
              isActiveTab
                ? "bg-verde-master-dark-900 text-blanco border-verde-master-dark-900"
                : "bg-blanco text-verde-master-dark-900 border-transparent"
            )}
          >
            {tab.label}
          </button>
        );
      })}
    </div>

    <div className={classNames("px-6 lg:px-10 py-6 lg:py-8", contentExtraClassName, bgClass, roundedClass)} style={bgStyle}>
      {item.tabs!.find((t) => t.id === activeTab)?.content}
    </div>
  </div>
);

interface AccordionContentProps {
  item: AccordionItem;
  effectiveOpen: boolean;
  hasTabs: boolean;
  activeTab?: string;
  bgClass: string;
  bgStyle?: React.CSSProperties;
  roundedClass?: string;
  contentClassName?: string;
  extraClassName?: string;
  setActiveTab: (accordionId: string, tabId: string) => void;
}

export const AccordionContent = ({
  item,
  effectiveOpen,
  hasTabs,
  activeTab,
  bgClass,
  bgStyle,
  roundedClass,
  contentClassName,
  extraClassName,
  setActiveTab,
}: AccordionContentProps) => (
  <div
    id={`content-${item.id}`}
    className={classNames(
      "transition-all duration-500 ease-in-out overflow-hidden",
      effectiveOpen ? "max-h-[5000px] opacity-100" : "max-h-0 opacity-0 pointer-events-none"
    )}
    aria-hidden={!effectiveOpen}
  >
    {hasTabs ? (
      <AccordionTabs
        item={item}
        activeTab={activeTab}
        bgClass={bgClass}
        bgStyle={bgStyle}
        roundedClass={roundedClass}
        contentClassName={contentClassName}
        contentExtraClassName={extraClassName}
        setActiveTab={setActiveTab}
      />
    ) : (
      <div
        className={classNames("", extraClassName, bgClass, contentClassName, roundedClass)}
        style={bgStyle}
      >
        {item.content}
      </div>
    )}
  </div>
);

const AccordionNoTitleBgItem = ({
  item,
  openItems,
  activeTabPerAccordion,
  enableHoverOpen,
  openItem,
  closeItem,
  toggleItem,
  setActiveTab,
  titleClassName,
  contentClassName,
  action,
}: AccordionNoTitleBgItemProps) => {
  const isOpen = openItems.has(item.id);
  const hasTabs = !!item.tabs && item.tabs.length > 0;
  const activeTab = activeTabPerAccordion[item.id] || item.tabs?.[0]?.id;
  const bgClass = item.background || "bg-blanco";
  const bgStyle = item.backgroundColor ? { backgroundColor: item.backgroundColor } : undefined;
  const roundedClass = (item.backgroundColor || item.background) ? 'rounded-br-[56px]' : undefined;
  const borderClass = item.wrapperBorder === 'none' ? '' : item.wrapperBorder === 'b' ? 'border-t-4' : 'border-t-4';
  const effectiveOpen = item.hideHeader ? true : isOpen;
  const itemAction = item.action ?? action;

  if (item.hideHeader) {
    return (
      <div
        key={item.id}
        id={item.id}
        className={classNames(borderClass || "", "border-verde-master-dark-900 transition-all duration-300")}
      >
        <AccordionContent
          item={item}
          effectiveOpen={effectiveOpen}
          hasTabs={hasTabs}
          activeTab={activeTab}
          bgClass={bgClass}
          bgStyle={bgStyle}
          roundedClass={roundedClass}
          contentClassName={contentClassName}
          setActiveTab={setActiveTab}
        />
      </div>
    );
  }

  return (
    <div
      key={item.id}
      id={item.id}
      onMouseEnter={enableHoverOpen ? () => openItem(item.id) : undefined}
      onMouseLeave={enableHoverOpen ? () => closeItem(item.id) : undefined}
      className={classNames(borderClass || "", "border-verde-master-dark-900 transition-all duration-300")}
    >
      <AccordionHeader
        item={item}
        isOpen={isOpen}
        titleClassName={titleClassName}
        itemAction={itemAction}
        toggleItem={toggleItem}
        bgClass={bgClass}
        bgStyle={bgStyle}
      />
      <AccordionContent
        item={item}
        effectiveOpen={effectiveOpen}
        hasTabs={hasTabs}
        activeTab={activeTab}
        bgClass={bgClass}
        bgStyle={bgStyle}
        roundedClass={roundedClass}
        contentClassName={contentClassName}
        setActiveTab={setActiveTab}
      />
    </div>
  );
};

export default function AccordionNoTitleBg({
  items,
  allowMultiple = false,
  className,
  titleClassName,
  contentClassName,
  sectionTitle, // eslint-disable-line @typescript-eslint/no-unused-vars
  action,
}: AccordionProps) {
  const [enableHoverOpen, setEnableHoverOpen] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;

    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => setEnableHoverOpen(!!mq.matches);
    update();

    if (typeof mq.addEventListener === "function") {
      mq.addEventListener("change", update);
      return () => mq.removeEventListener("change", update);
    }

    const legacyMq = mq as LegacyMediaQueryList;
    const listener = update as unknown as (this: MediaQueryList, ev: MediaQueryListEvent) => void;
    legacyMq.addListener?.(listener);
    return () => legacyMq.removeListener?.(listener);
  }, []);

  const {
    openItems,
    activeTabPerAccordion,
    toggleItem,
    openItem,
    closeItem,
    setActiveTab,
  } = useAccordionState(items, allowMultiple);

  return (
    <div className={classNames("w-full", className)}>
      {/* Items del acordeón */}
      <div className="bg-blanco">
        {items.map((item) => (
          <AccordionNoTitleBgItem
            key={item.id}
            item={item}
            openItems={openItems}
            activeTabPerAccordion={activeTabPerAccordion}
            enableHoverOpen={enableHoverOpen}
            openItem={openItem}
            closeItem={closeItem}
            toggleItem={toggleItem}
            setActiveTab={setActiveTab}
            titleClassName={titleClassName}
            contentClassName={contentClassName}
            action={action}
          />
        ))}
      </div>
    </div>
  );
}
