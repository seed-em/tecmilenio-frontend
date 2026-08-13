"use client";

import { useEffect, useState } from "react";
import ArrowDownwardIcon from "@mui/icons-material/ArrowDownward";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import Button from "@/components/ui/Button";

interface LegacyMediaQueryList {
  addListener?: (listener: (this: MediaQueryList, ev: MediaQueryListEvent) => void) => void;
  removeListener?: (listener: (this: MediaQueryList, ev: MediaQueryListEvent) => void) => void;
}

export interface AccordionTabItem {
  id: string;
  label: string;
  content: React.ReactNode;
}

export interface AccordionItem {
  id: string;
  title: string;
  content?: React.ReactNode;
  tabs?: AccordionTabItem[];
  defaultOpen?: boolean;
  background?: string;
  backgroundColor?: string;
  hideHeader?: boolean;
  wrapperBorder?: "y" | "b" | "none";
  action?: { text: string; href: string };
  nonExpandable?: boolean;
}

export interface AccordionProgramsProps {
  items: AccordionItem[];
  allowMultiple?: boolean;
  className?: string;
  titleClassName?: string;
  contentClassName?: string;
  action?: { text: string; href: string };
}

function classNames(...parts: Array<string | false | undefined>) {
  return parts.filter(Boolean).join(" ");
}

interface AccordionProgramsItemProps {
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

const AccordionProgramsActionButton = ({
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
        className="!px-0 !py-0"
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
        className="gap-3 !py-0 !px-0"
        textClassName="!text-verde-master-dark-500 !ml-0 !px-0 !py-0 font-bold group-hover:!text-verde-master-medium-500 hidden lg:block"
        iconCircleClassName="!border-verde-master-dark-500 !text-verde-master-dark-500 !bg-transparent group-hover:!border-verde-master-medium-500 group-hover:!text-verde-master-medium-500"
        iconRight={<ArrowForwardIcon style={{ fontSize: 24 }} />}
      >
        {text}
      </Button>
    )}
  </div>
);

const AccordionProgramsArrowButton = ({
  isOpen,
  isNonExpandable,
  onClick,
}: {
  isOpen: boolean;
  isNonExpandable: boolean;
  onClick: () => void;
}) => (
  <button
    type="button"
    onClick={isNonExpandable ? undefined : onClick}
    className={classNames(
      "absolute top-1/2 -translate-y-1/2 cursor-pointer right-6 lg:right-8 flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center border-3 transition-all duration-300",
      isOpen
        ? "bg-verde-master-dark-500 border-verde-master-dark-500 text-blanco"
        : "bg-blanco border-verde-master-dark-500 text-verde-master-dark-500"
    )}
    aria-label={isOpen ? "Cerrar" : "Abrir"}
    aria-expanded={isNonExpandable ? false : isOpen}
  >
    <ArrowDownwardIcon
      className={classNames(
        "text-[28px] transition-transform duration-500 ease-in-out",
        isOpen ? "rotate-180" : "rotate-0"
      )}
    />
  </button>
);

interface AccordionProgramsHeaderProps {
  item: AccordionItem;
  isOpen: boolean;
  isNonExpandable: boolean;
  titleClassName?: string;
  itemAction?: { text: string; href: string };
  toggleItem: (id: string) => void;
  bgClass: string;
  bgStyle?: React.CSSProperties;
}

const AccordionProgramsHeader = ({
  item,
  isOpen,
  isNonExpandable,
  titleClassName,
  itemAction,
  toggleItem,
  bgClass,
  bgStyle,
}: AccordionProgramsHeaderProps) => (
  <div className={classNames("relative", isOpen && bgClass)} style={isOpen ? bgStyle : undefined}>
    <button
      type="button"
      onClick={isNonExpandable ? undefined : () => toggleItem(item.id)}
      className={classNames(
        "w-full cursor-pointer px-4 lg:px-8 py-6 lg:py-6 pr-20 text-left transition-all duration-200",
        titleClassName
      )}
      aria-expanded={isNonExpandable ? false : isOpen}
      aria-controls={`content-${item.id}`}
    >
      <h4 className="text-verde-master-dark-500 text-xl lg:text-2xl font-bold max-w-[197px] lg:max-w-[85%] pr-10 lg:pr-0">
        {item.title}
      </h4>
    </button>
    {itemAction?.href ? (
      <AccordionProgramsActionButton href={itemAction.href} text={itemAction.text} isOpen={isOpen} />
    ) : (
      <AccordionProgramsArrowButton isOpen={isOpen} isNonExpandable={isNonExpandable} onClick={() => toggleItem(item.id)} />
    )}
  </div>
);

interface AccordionProgramsTabsProps {
  item: AccordionItem;
  activeTab?: string;
  bgClass: string;
  bgStyle?: React.CSSProperties;
  roundedClass?: string;
  contentClassName?: string;
  setActiveTab: (accordionId: string, tabId: string) => void;
}

const AccordionProgramsTabs = ({
  item,
  activeTab,
  bgClass,
  bgStyle,
  roundedClass,
  contentClassName,
  setActiveTab,
}: AccordionProgramsTabsProps) => (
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

    <div
      className={classNames(
        "px-6 lg:px-10 py-6 lg:py-8",
        "tecmi-link tecmi-link-light",
        "tecmi-accordion-desc",
        bgClass,
        roundedClass
      )}
      style={bgStyle}
    >
      {item.tabs!.find((t) => t.id === activeTab)?.content}
    </div>
  </div>
);

interface AccordionProgramsContentProps {
  item: AccordionItem;
  isNonExpandable: boolean;
  effectiveOpen: boolean;
  hasTabs: boolean;
  activeTab?: string;
  bgClass: string;
  bgStyle?: React.CSSProperties;
  roundedClass?: string;
  contentClassName?: string;
  setActiveTab: (accordionId: string, tabId: string) => void;
}

const AccordionProgramsContent = ({
  item,
  isNonExpandable,
  effectiveOpen,
  hasTabs,
  activeTab,
  bgClass,
  bgStyle,
  roundedClass,
  contentClassName,
  setActiveTab,
}: AccordionProgramsContentProps) => {
  if (isNonExpandable) return null;
  return (
    <div
      id={`content-${item.id}`}
      className={classNames(
        "transition-all duration-500 ease-in-out overflow-hidden",
        effectiveOpen ? "max-h-[5000px] opacity-100" : "max-h-0 opacity-0 pointer-events-none"
      )}
      aria-hidden={!effectiveOpen}
    >
      {hasTabs ? (
        <AccordionProgramsTabs
          item={item}
          activeTab={activeTab}
          bgClass={bgClass}
          bgStyle={bgStyle}
          roundedClass={roundedClass}
          contentClassName={contentClassName}
          setActiveTab={setActiveTab}
        />
      ) : (
        <div
          className={classNames(
            "",
            "tecmi-link tecmi-link-light",
            "tecmi-accordion-desc",
            bgClass,
            contentClassName,
            roundedClass
          )}
          style={bgStyle}
        >
          {item.content}
        </div>
      )}
    </div>
  );
};

const AccordionProgramsItem = ({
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
}: AccordionProgramsItemProps) => {
  const isOpen = openItems.has(item.id);
  const hasTabs = !!item.tabs && item.tabs.length > 0;
  const activeTab = activeTabPerAccordion[item.id] || item.tabs?.[0]?.id;
  const bgClass = item.background || "bg-blanco";
  const bgStyle = item.backgroundColor ? { backgroundColor: item.backgroundColor } : undefined;
  const roundedClass = item.backgroundColor || item.background ? "rounded-br-[32px] lg:rounded-br-[56px]" : undefined;
  const borderClass = item.wrapperBorder === "none" ? "" : item.wrapperBorder === "b" ? "border-t-4" : "border-t-4";
  const itemAction = item.action ?? action;
  const isNonExpandable = Boolean(item.nonExpandable);
  const effectiveOpen = item.hideHeader ? true : isNonExpandable ? false : isOpen;

  if (item.hideHeader) {
    return (
      <div
        key={item.id}
        id={item.id}
        className={classNames(borderClass || "", "border-verde-master-dark-900 transition-all duration-300")}
      >
        <AccordionProgramsContent
          item={item}
          isNonExpandable={isNonExpandable}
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
      onMouseEnter={
        enableHoverOpen && !isNonExpandable ? () => openItem(item.id) : undefined
      }
      onMouseLeave={
        enableHoverOpen && !isNonExpandable ? () => closeItem(item.id) : undefined
      }
      className={classNames(borderClass || "", "border-verde-master-dark-900 transition-all duration-300")}
    >
      <AccordionProgramsHeader
        item={item}
        isOpen={isOpen}
        isNonExpandable={isNonExpandable}
        titleClassName={titleClassName}
        itemAction={itemAction}
        toggleItem={toggleItem}
        bgClass={bgClass}
        bgStyle={bgStyle}
      />
      <AccordionProgramsContent
        item={item}
        isNonExpandable={isNonExpandable}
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

export default function AccordionPrograms({
  items,
  allowMultiple = false,
  className,
  titleClassName,
  contentClassName,
  action,
}: AccordionProgramsProps) {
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

  const [openItems, setOpenItems] = useState<Set<string>>(() => {
    const defaults = new Set<string>();
    items.forEach((item) => {
      if (item.defaultOpen) defaults.add(item.id);
    });
    return defaults;
  });

  const [activeTabPerAccordion, setActiveTabPerAccordion] = useState<Record<string, string>>({});

  const toggleItem = (id: string) => {
    setOpenItems((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        if (!allowMultiple) next.clear();
        next.add(id);
      }
      return next;
    });
  };

  const openItem = (id: string) => {
    setOpenItems((prev) => {
      if (prev.has(id)) return prev;
      const next = new Set(prev);
      if (!allowMultiple) next.clear();
      next.add(id);
      return next;
    });
  };

  const closeItem = (id: string) => {
    setOpenItems((prev) => {
      if (!prev.has(id)) return prev;
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  };

  const setActiveTab = (accordionId: string, tabId: string) => {
    setActiveTabPerAccordion((prev) => ({
      ...prev,
      [accordionId]: tabId,
    }));
  };

  return (
    <div className={classNames("w-full", className)}>
      <div className="bg-blanco">
        {items.map((item) => (
          <AccordionProgramsItem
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
