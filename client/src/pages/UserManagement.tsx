import { Users } from "lucide-react";

import { ResourcePage } from "./ResourcePage";

export const UserManagementPage = () => (
  <ResourcePage
    description="Platform account controls for super administrators."
    icon={Users}
    items={[
      {
        description: "Institution owners, admins, and personal teachers are governed by role middleware.",
        id: "roles",
        meta: "Authorization active",
        title: "Role management",
      },
      {
        description: "Inactive accounts are blocked during authentication and token refresh.",
        id: "activation",
        meta: "Account status enforced",
        title: "Account activation",
      },
      {
        description: "Invitation acceptance handles new and existing users through secure tokens.",
        id: "invitations",
        meta: "Invite flow active",
        title: "User invitations",
      },
    ]}
    title="User Management"
  />
);
