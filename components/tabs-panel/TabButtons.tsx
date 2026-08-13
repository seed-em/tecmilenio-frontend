"use client";

import { cloneElement, isValidElement } from "react";
import { Button } from "@/components/ui";
import type { ButtonSegment } from "@/components/ui/Button";

export interface TabButtonConfig {
  text: string;
  href?: string;
  download?: boolean;
  iconLeft?: React.ReactNode;
  iconRight?: React.ReactNode;
  segment?: ButtonSegment;
}

export interface TabButtonsProps {
  primaryButton?: TabButtonConfig | null;
  secondaryButton?: TabButtonConfig | null;
}

function withSize24(icon: React.ReactNode): React.ReactNode {
  if (!isValidElement(icon)) return icon;
  return cloneElement(icon as React.ReactElement<{ style?: React.CSSProperties }>, { style: { fontSize: 24 } });
}

export function TabButtons({ primaryButton, secondaryButton }: TabButtonsProps) {
  if (!primaryButton?.text && !secondaryButton?.text) return null;
  return (
    <div className="flex flex-wrap items-center gap-6 mt-8 justify-center lg:justify-start">
      {primaryButton?.text && (
        <Button
          href={primaryButton.href}
          download={primaryButton.download}
          variant="primary"
          segment={primaryButton.segment ?? "professional"}
          size="medium"
          iconLeft={withSize24(primaryButton.iconLeft)}
          iconRight={withSize24(primaryButton.iconRight)}
          className="lg:w-fit"
          iconCircleClassName="w-12 h-12"
          fullWidth
        >
          {primaryButton.text}
        </Button>
      )}
      {secondaryButton?.text && (
        <Button
          href={secondaryButton.href}
          download={secondaryButton.download}
          segment="banner"
          variant="outline-inverse"
          className="gap-3 !py-0 !pr-0 lg:w-fit"
          textClassName="!text-verde-master-dark-500 w-full text-center !ml-0 font-bold group-hover:!text-verde-master-medium-500"
          iconCircleClassName="!border-verde-master-dark-500 min-w-12 h-12 !text-verde-master-dark-500 !bg-transparent group-hover:!border-verde-master-medium-500 group-hover:!text-verde-master-medium-500"
          iconRight={withSize24(secondaryButton.iconRight)}
          focus="secondary-a"
          fullWidth
        >
          {secondaryButton.text}
        </Button>
      )}
    </div>
  );
}
