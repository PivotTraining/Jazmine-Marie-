"use client";

import { useInView } from "@/lib/hooks/use-in-view";
import { type ReactNode } from "react";

interface AnimateOnScrollProps {
  children: ReactNode;
  animation?: "fade-up" | "fade-in" | "slide-up" | "slide-left" | "slide-right" | "scale";
  delay?: number;
  duration?: number;
  className?: string;
}

// Every kind of entrance is the same small, quick fade. Things don't slide or zoom in.
const gentle = { hidden: "opacity-0 translate-y-3", visible: "opacity-100 translate-y-0" };
const animations = { "fade-up": gentle, "fade-in": gentle, "slide-up": gentle, "slide-left": gentle, "slide-right": gentle, scale: gentle };

export function AnimateOnScroll({
  children,
  animation = "fade-up",
  delay = 0,
  duration = 400,
  className = "",
}: AnimateOnScrollProps) {
  const [ref, isInView] = useInView<HTMLDivElement>();
  const { hidden, visible } = animations[animation];

  return (
    <div
      ref={ref}
      className={`transition-all ease-out ${isInView ? visible : hidden} ${className}`}
      style={{
        transitionDuration: `${duration}ms`,
        transitionDelay: `${delay}ms`,
      }}
    >
      {children}
    </div>
  );
}
