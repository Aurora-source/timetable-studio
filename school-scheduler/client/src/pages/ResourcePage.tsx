import type { LucideIcon } from "lucide-react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export const ResourcePage = ({
  description,
  icon: Icon,
  title,
}: {
  description: string;
  icon: LucideIcon;
  title: string;
}) => (
  <div className="space-y-6">
    <section className="space-y-2">
      <h1 className="text-2xl font-semibold tracking-normal">{title}</h1>
      <p className="max-w-2xl text-sm leading-6 text-muted-foreground">{description}</p>
    </section>
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-muted">
            <Icon aria-hidden="true" size={18} />
          </span>
          <div>
            <CardTitle>{title}</CardTitle>
            <CardDescription>Read-only foundation ready for future CRUD.</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid gap-3 sm:grid-cols-3">
          {["Records", "Filters", "Activity"].map((label) => (
            <div
              className="rounded-xl border border-dashed border-border bg-background p-4"
              key={label}
            >
              <p className="text-sm font-medium">{label}</p>
              <p className="mt-1 text-sm text-muted-foreground">Pending implementation</p>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  </div>
);
