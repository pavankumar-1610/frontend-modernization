"use client";

import { useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

interface CollapsibleProps {
  title: string;
  children: ReactNode;
  defaultOpen?: boolean;
  className?: string;
}

export function Collapsible({
  title,
  children,
  defaultOpen = false,
  className,
}: CollapsibleProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className={className}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "flex items-center gap-1.5 text-sm text-muted-foreground font-semibold tracking-wide uppercase",
          "hover:text-accent-2 transition-colors bg-transparent border-none p-0 cursor-pointer"
        )}
      >
        <span
          className={cn(
            "transition-transform duration-200 inline-block",
            isOpen && "rotate-90"
          )}
        >
          {">"}
        </span>
        {title}
      </button>
      <div
        className={cn(
          "overflow-hidden transition-all duration-200",
          isOpen ? "mt-3.5 max-h-[2000px] opacity-100" : "max-h-0 opacity-0"
        )}
      >
        {children}
      </div>
    </div>
  );
}
