"use client";

import { cn } from "@/lib/utils";

interface PillOption {
  value: string;
  label: string;
}

interface PillGroupProps {
  options: readonly PillOption[] | PillOption[];
  selected: string[];
  onSelectionChange: (selected: string[]) => void;
  className?: string;
}

export function PillGroup({
  options,
  selected,
  onSelectionChange,
  className,
}: PillGroupProps) {
  const toggleOption = (value: string) => {
    if (selected.includes(value)) {
      onSelectionChange(selected.filter((v) => v !== value));
    } else {
      onSelectionChange([...selected, value]);
    }
  };

  return (
    <div className={cn("flex flex-wrap gap-2", className)}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          onClick={() => toggleOption(option.value)}
          className={cn(
            "pill",
            selected.includes(option.value) && "active"
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
