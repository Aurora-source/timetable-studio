import { SlidersHorizontal } from "lucide-react";

import { ResourcePage } from "./ResourcePage";

export const SystemSettingsPage = () => (
  <ResourcePage
    description="Runtime configuration and platform safeguards."
    icon={SlidersHorizontal}
    items={[
      {
        description: "Environment variables are validated before the API starts.",
        id: "environment",
        meta: "Startup guard",
        title: "Environment validation",
      },
      {
        description: "PM2 process management, graceful shutdown, and health checks are configured.",
        id: "runtime",
        meta: "Production runtime",
        title: "Runtime controls",
      },
      {
        description: "Nginx security headers, compression, and asset caching are documented.",
        id: "edge",
        meta: "Deployment hardening",
        title: "Reverse proxy",
      },
    ]}
    title="System Settings"
  />
);
