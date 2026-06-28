import { X } from "lucide-react";
import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const Dialog = ({
  children,
  className,
  description,
  onOpenChange,
  open,
  title,
}: {
  children: ReactNode;
  className?: string;
  description?: string;
  onOpenChange: (open: boolean) => void;
  open: boolean;
  title: string;
}) => {
  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-background/80 px-4 py-6 backdrop-blur-sm">
      <div
        aria-modal="true"
        className={cn(
          "max-h-[calc(100vh-3rem)] w-full max-w-xl overflow-y-auto rounded-2xl border border-border bg-surface text-foreground shadow-sm",
          className,
        )}
        role="dialog"
      >
        <div className="flex items-start justify-between gap-4 border-b border-border p-5">
          <div className="space-y-1">
            <h2 className="text-base font-semibold tracking-normal">{title}</h2>
            {description ? (
              <p className="text-sm leading-6 text-muted-foreground">{description}</p>
            ) : null}
          </div>
          <Button
            aria-label="Close dialog"
            onClick={() => onOpenChange(false)}
            size="icon"
            type="button"
            variant="ghost"
          >
            <X aria-hidden="true" size={17} />
          </Button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
};
