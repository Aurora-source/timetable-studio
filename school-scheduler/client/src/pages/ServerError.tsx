import { appRoutes } from "@school-scheduler/shared";
import { Link } from "react-router";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export const ServerErrorPage = () => (
  <div className="grid min-h-screen place-items-center bg-background px-4 text-foreground">
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Something went wrong</CardTitle>
        <CardDescription>The server could not complete the request.</CardDescription>
      </CardHeader>
      <CardContent>
        <Button asChild>
          <Link to={appRoutes.dashboard}>Return to dashboard</Link>
        </Button>
      </CardContent>
    </Card>
  </div>
);
