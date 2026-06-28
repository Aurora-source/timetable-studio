import { appRoutes } from "@school-scheduler/shared";
import { Link } from "react-router";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const NotFoundPage = () => (
  <div className="grid min-h-screen place-items-center bg-background px-4 text-foreground">
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Page not found</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm leading-6 text-muted-foreground">
          The route does not exist in the current application shell.
        </p>
        <Button asChild>
          <Link to={appRoutes.dashboard}>Return to dashboard</Link>
        </Button>
      </CardContent>
    </Card>
  </div>
);
