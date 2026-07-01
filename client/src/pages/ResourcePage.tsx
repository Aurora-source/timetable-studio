import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export type ResourcePageItem = {
  action?: ReactNode;
  description: string;
  id: string;
  meta?: string;
  title: string;
};

export const ResourcePage = ({
  description,
  emptyDescription = "No records found for the active workspace.",
  icon: Icon,
  hidePageHeader = false,
  isError = false,
  isLoading = false,
  items = [],
  title,
}: {
  description: string;
  emptyDescription?: string;
  icon: LucideIcon;
  hidePageHeader?: boolean;
  isError?: boolean;
  isLoading?: boolean;
  items?: ResourcePageItem[];
  title: string;
}) => (
  <div className="space-y-6">
    {!hidePageHeader ? (
      <section className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-normal">{title}</h1>
        <p className="max-w-2xl text-sm leading-6 text-muted-foreground">{description}</p>
      </section>
    ) : null}
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-muted">
            <Icon aria-hidden="true" size={18} />
          </span>
          <div>
            <CardTitle>{title}</CardTitle>
            <CardDescription>{items.length} records in the active workspace</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
          </div>
        ) : isError ? (
          <div className="rounded-xl border border-dashed border-border bg-background p-6 text-center text-sm text-muted-foreground">
            {title} could not be loaded.
          </div>
        ) : items.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border bg-background p-6 text-center text-sm text-muted-foreground">
            {emptyDescription}
          </div>
        ) : (
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {items.map((item) => (
            <div
              className="rounded-xl border border-border bg-background p-4"
              key={item.id}
            >
              <div className="flex items-start justify-between gap-3">
                <p className="text-sm font-medium">{item.title}</p>
                {item.action}
              </div>
              <p className="mt-1 text-sm text-muted-foreground">{item.description}</p>
              {item.meta ? (
                <p className="mt-3 text-xs font-medium text-muted-foreground">{item.meta}</p>
              ) : null}
            </div>
          ))}
          </div>
        )}
      </CardContent>
    </Card>
  </div>
);
