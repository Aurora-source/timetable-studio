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

export const SessionExpiredPage = () => (
  <div className="grid min-h-screen place-items-center bg-background px-4 text-foreground">
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Session expired</CardTitle>
        <CardDescription>Please sign in again to continue securely.</CardDescription>
      </CardHeader>
      <CardContent>
        <Button asChild>
          <Link to={appRoutes.login}>Sign in again</Link>
        </Button>
      </CardContent>
    </Card>
  </div>
);
