import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { CheckCircle2, Info, TriangleAlert, X, XCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { createClientId } from "@/lib/id";
import { cn } from "@/lib/utils";

type ToastVariant = "success" | "error" | "info" | "warning";

type ToastInput = {
  description?: string;
  title: string;
  variant?: ToastVariant;
};

type ToastRecord = ToastInput & {
  id: string;
  variant: ToastVariant;
};

type ToastContextValue = {
  showToast: (toast: ToastInput) => void;
};

const ToastContext = createContext<ToastContextValue | null>(null);

const iconByVariant = {
  error: XCircle,
  info: Info,
  success: CheckCircle2,
  warning: TriangleAlert,
} satisfies Record<ToastVariant, typeof Info>;

const variantClassName = {
  error: "border-border",
  info: "border-border",
  success: "border-border",
  warning: "border-border",
} satisfies Record<ToastVariant, string>;

export const ToastProvider = ({ children }: { children: ReactNode }) => {
  const [toasts, setToasts] = useState<ToastRecord[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((currentToasts) => currentToasts.filter((toast) => toast.id !== id));
  }, []);

  const showToast = useCallback(
    ({ description, title, variant = "info" }: ToastInput) => {
      const id = createClientId();

      setToasts((currentToasts) => [
        ...currentToasts.slice(-3),
        {
          description,
          id,
          title,
          variant,
        },
      ]);

      window.setTimeout(() => {
        dismissToast(id);
      }, 4_000);
    },
    [dismissToast],
  );

  const value = useMemo<ToastContextValue>(() => ({ showToast }), [showToast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        className="fixed right-4 top-4 z-50 flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-2"
      >
        {toasts.map((toast) => {
          const Icon = iconByVariant[toast.variant];

          return (
            <div
              className={cn(
                "rounded-2xl border bg-surface p-4 text-foreground shadow-sm transition-all duration-200",
                variantClassName[toast.variant],
              )}
              key={toast.id}
              role="status"
            >
              <div className="flex gap-3">
                <Icon aria-hidden="true" className="mt-0.5 shrink-0" size={17} />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium">{toast.title}</p>
                  {toast.description ? (
                    <p className="mt-1 text-sm leading-5 text-muted-foreground">
                      {toast.description}
                    </p>
                  ) : null}
                </div>
                <Button
                  aria-label="Dismiss notification"
                  className="-mr-2 -mt-2"
                  onClick={() => dismissToast(toast.id)}
                  size="icon"
                  type="button"
                  variant="ghost"
                >
                  <X aria-hidden="true" size={15} />
                </Button>
              </div>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = (): ToastContextValue => {
  const context = useContext(ToastContext);

  if (!context) {
    throw new Error("useToast must be used within ToastProvider.");
  }

  return context;
};
