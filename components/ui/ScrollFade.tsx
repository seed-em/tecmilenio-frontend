"use client";

import { ReactNode, RefObject, useEffect, useState } from "react";

interface ScrollFadeProps {
  children: ReactNode;
  scrollRef: RefObject<HTMLElement | null>;
  color?: "white" | "green" | "transparent";
}

export default function ScrollFade({ children, scrollRef, color = "white" }: ScrollFadeProps) {
  const [showLeft, setShowLeft] = useState(false);
  const [showRight, setShowRight] = useState(false);

  useEffect(() => {
    const element = scrollRef.current;
    if (!element) return;

    const updateFades = () => {
      const { scrollLeft, scrollWidth, clientWidth } = element;
      setShowLeft(scrollLeft > 5);
      setShowRight(scrollLeft < scrollWidth - clientWidth - 5);
    };

    // Verificar inicialmente
    setTimeout(updateFades, 100);

    // Escuchar eventos
    element.addEventListener('scroll', updateFades);
    window.addEventListener('resize', updateFades);

    const observer = new ResizeObserver(updateFades);
    observer.observe(element);

    return () => {
      element.removeEventListener('scroll', updateFades);
      window.removeEventListener('resize', updateFades);
      observer.disconnect();
    };
  }, [scrollRef]);

  return (
    <div className="scroll-fade-container">
      <div className={`scroll-fade-left ${color} ${showLeft ? 'show' : ''}`} />
      <div className={`scroll-fade-right ${color} ${showRight ? 'show' : ''}`} />
      {children}
    </div>
  );
}
