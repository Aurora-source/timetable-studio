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

export const ForbiddenPage = () => (
  <div className="space-y-6">
    <Card>
      <CardHeader>
        <CardTitle>Access denied</CardTitle>
        <CardDescription>
          Your account does not have permission to open this page.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Button asChild>
          <Link to={appRoutes.dashboard}>Return to dashboard</Link>
        </Button>
      </CardContent>
    </Card>
  </div>
);
