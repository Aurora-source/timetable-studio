import type { InputHTMLAttributes } from "react";

import { cn } from "@/lib/utils";

export type CheckboxProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type">;

export const Checkbox = ({ className, ...props }: CheckboxProps) => (
  <input
    className={cn(
      "h-4 w-4 rounded border border-border bg-surface text-primary accent-primary outline-none transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50",
      className,
    )}
    type="checkbox"
    {...props}
  />
);
