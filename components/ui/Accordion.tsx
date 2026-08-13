"use client";

import { cn } from "@/helpers/cn";
import { AccordionContent, AccordionHeader } from "./AccordionNoTitleBg";
import { useAccordionState } from "./useAccordionState";
import type { AccordionItem, AccordionProps, AccordionTabItem } from "./AccordionNoTitleBg";

export type { AccordionItem, AccordionProps, AccordionTabItem };

const classNames = cn;

export default function Accordion({
  items,
  allowMultiple = false,
  className,
  titleClassName,
  contentClassName,
  sectionTitle, // eslint-disable-line @typescript-eslint/no-unused-vars
}: AccordionProps) {
  const {
    openItems,
    activeTabPerAccordion,
    toggleItem,
    setActiveTab,
  } = useAccordionState(items, allowMultiple);

  return (
    <div className={classNames("w-full", className)}>
      <div className="bg-blanco">
        {items.map((item) => {
          const isOpen = openItems.has(item.id);
          const hasTabs = !!item.tabs && item.tabs.length > 0;
          const activeTab = activeTabPerAccordion[item.id] || item.tabs?.[0]?.id;
          const bgClass = item.background || "bg-blanco";
          const bgStyle = item.backgroundColor ? { backgroundColor: item.backgroundColor } : undefined;
          const roundedClass = (item.backgroundColor || item.background) ? 'rounded-br-[32px] lg:rounded-br-[56px]' : undefined;
          const borderClass = item.wrapperBorder === 'none' ? '' : item.wrapperBorder === 'b' ? 'border-t-4' : 'border-t-4';
          const effectiveOpen = item.hideHeader ? true : isOpen;

          return (
            <div
              key={item.id}
              id={item.id}
              className={classNames(
                borderClass || "",
                "border-verde-master-dark-900 transition-all duration-300"
              )}
            >
              {!item.hideHeader && (
                <AccordionHeader
                  item={item}
                  isOpen={isOpen}
                  titleClassName={titleClassName}
                  toggleItem={toggleItem}
                  bgClass={bgClass}
                  bgStyle={bgStyle}
                />
              )}
              <AccordionContent
                item={item}
                effectiveOpen={effectiveOpen}
                hasTabs={hasTabs}
                activeTab={activeTab}
                bgClass={bgClass}
                bgStyle={bgStyle}
                roundedClass={roundedClass}
                contentClassName={contentClassName}
                extraClassName="tecmi-link tecmi-link-light tecmi-accordion-desc"
                setActiveTab={setActiveTab}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
