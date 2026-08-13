import { useEffect } from "react";

export function useTabScroll(
  containerRef: React.RefObject<HTMLDivElement | null>,
  btnRef: React.RefObject<HTMLButtonElement | null>,
  activeKey: string
) {
  useEffect(() => {
    const container = containerRef.current;
    const btn = btnRef.current;
    if (!container || !btn) return;
    const c = container.getBoundingClientRect();
    const b = btn.getBoundingClientRect();
    if (b.left < c.left || b.right > c.right) {
      container.scrollTo({
        left:
          b.left < c.left
            ? container.scrollLeft + (b.left - c.left) - 16
            : container.scrollLeft + (b.right - c.right) + 16,
        behavior: "smooth",
      });
    }
  }, [activeKey, containerRef, btnRef]);
}
