"use client";

import React, { forwardRef } from "react";
import DOMPurify from "isomorphic-dompurify";

export interface SafeHtmlProps extends React.HTMLAttributes<HTMLElement> {
  html: string;
  as?: React.ElementType;
}

const SafeHtml = forwardRef<HTMLElement, SafeHtmlProps>(({ html, as: Component = "div", ...rest }, ref) => {
  if (!html) return null;
  return React.createElement(Component, {
    ...rest,
    ref,
    dangerouslySetInnerHTML: { __html: DOMPurify.sanitize(html, { USE_PROFILES: { html: true }, ADD_ATTR: ["style"] }) },
  });
});

SafeHtml.displayName = "SafeHtml";
export default SafeHtml;
