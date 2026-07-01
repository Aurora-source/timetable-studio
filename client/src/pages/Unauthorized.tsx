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

export const UnauthorizedPage = () => (
  <div className="grid min-h-screen place-items-center bg-background px-4 text-foreground">
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Sign in required</CardTitle>
        <CardDescription>Your session is missing or no longer valid.</CardDescription>
      </CardHeader>
      <CardContent>
        <Button asChild>
          <Link to={appRoutes.login}>Go to login</Link>
        </Button>
      </CardContent>
    </Card>
  </div>
);
