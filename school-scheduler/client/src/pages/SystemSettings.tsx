import { SlidersHorizontal } from "lucide-react";

import { ResourcePage } from "./ResourcePage";

export const SystemSettingsPage = () => (
  <ResourcePage
    description="Super admin system configuration surface."
    icon={SlidersHorizontal}
    title="System Settings"
  />
);
