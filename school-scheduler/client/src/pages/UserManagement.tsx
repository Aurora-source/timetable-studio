import { Users } from "lucide-react";

import { ResourcePage } from "./ResourcePage";

export const UserManagementPage = () => (
  <ResourcePage
    description="Super admin account and role management surface."
    icon={Users}
    title="User Management"
  />
);
