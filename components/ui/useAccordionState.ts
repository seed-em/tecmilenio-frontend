import { useState } from "react";

export function useAccordionState(
  items: { id: string; defaultOpen?: boolean }[],
  allowMultiple: boolean = false
) {
  const [openItems, setOpenItems] = useState<Set<string>>(() => {
    const defaults = new Set<string>();
    items.forEach((item) => {
      if (item.defaultOpen) {
        defaults.add(item.id);
      }
    });
    return defaults;
  });

  const [activeTabPerAccordion, setActiveTabPerAccordion] = useState<Record<string, string>>({});

  const applyItemOpen = (prev: Set<string>, id: string, open: boolean) => {
    if (prev.has(id) === open) return prev;
    const next = new Set(prev);
    if (open) {
      if (!allowMultiple) next.clear();
      next.add(id);
    } else {
      next.delete(id);
    }
    return next;
  };

  const toggleItem = (id: string) => setOpenItems((prev) => applyItemOpen(prev, id, !prev.has(id)));
  const openItem = (id: string) => setOpenItems((prev) => applyItemOpen(prev, id, true));
  const closeItem = (id: string) => setOpenItems((prev) => applyItemOpen(prev, id, false));

  const setActiveTab = (accordionId: string, tabId: string) => {
    setActiveTabPerAccordion((prev) => ({
      ...prev,
      [accordionId]: tabId,
    }));
  };

  return {
    openItems,
    activeTabPerAccordion,
    toggleItem,
    openItem,
    closeItem,
    setActiveTab,
  };
}
