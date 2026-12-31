import type { ReactNode } from "react";

/**
 * A plain wrapper. Sections used to be invisible until you scrolled to them, then slid or zoomed in.
 * Now the whole page is there from the start, on any phone. The old props are still accepted.
 */
export function AnimateOnScroll({ children, className }: {
  children: ReactNode; className?: string; delay?: number; duration?: number;
  animation?: "fade-up" | "fade-in" | "slide-up" | "slide-left" | "slide-right" | "scale";
}) {
  return <div className={className}>{children}</div>;
}
