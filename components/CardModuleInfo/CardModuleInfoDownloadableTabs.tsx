"use client";

import React, { useState } from "react";
import Tabs, { TabItem } from "@/components/ui/Tabs";
import getIcon from "@/utils/icons";

export interface DownloadableTabLink {
  key: string;
  text: string;
  href: string;
  fileName?: string;
}

export interface DownloadableTab {
  id: string;
  label: string;
  links: DownloadableTabLink[];
}

export interface CardModuleInfoDownloadableTabsProps {
  title?: string;
  iconName?: string;
  tabs: DownloadableTab[];
}

export default function CardModuleInfoDownloadableTabs({
  title,
  iconName,
  tabs,
}: CardModuleInfoDownloadableTabsProps) {
  const [activeId, setActiveId] = useState<string>(tabs[0]?.id ?? "");

  if (!tabs.length) return null;

  const activeTab = tabs.find((t) => t.id === activeId) ?? tabs[0];
  const tabItems: TabItem[] = tabs.map((t) => ({ id: t.id, label: t.label }));
  const LinkIcon = iconName ? getIcon(iconName) : null;

  return (
    <section className="w-full">
      <div className="w-full max-w-content mx-auto px-4 lg:px-10">
        {title ? (
          <h5 className="text-verde-master-dark-500 leading-tight mb-6">
            {title}
          </h5>
        ) : null}

        <Tabs
          items={tabItems}
          activeId={activeId}
          onChange={setActiveId}
          variant="accordion"
        />

        <div className="mt-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 lg:gap-y-6 lg:gap-x-10">
            {[...activeTab.links]
              .sort((a, b) =>
                (a.text || "").localeCompare(b.text || "", "es", {
                  sensitivity: "base",
                  numeric: true,
                })
              )
              .map((l) => (
              <a
                key={l.key}
                href={l.href}
                download={l.fileName || true}
                title={l.text}
                className="group inline-flex items-center gap-2 py-3 font-bold text-verde-master-dark-500 hover:text-verde-master-medium-500 transition-colors w-fit"
              >
                <span className="line-clamp-2">{l.text}</span>
                {LinkIcon ? (
                  <LinkIcon
                    className="flex-shrink-0 text-verde-master-dark-500 group-hover:text-verde-master-medium-500 transition-colors"
                    style={{ fontSize: 20 }}
                  />
                ) : null}
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
