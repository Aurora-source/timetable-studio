import { useEffect, type ReactNode } from "react";
import { io } from "socket.io-client";

import { useAuth } from "@/features/auth/auth-context";
import { apiBaseUrl } from "@/lib/api";
import { queryClient } from "@/lib/query-client";

export const RealtimeProvider = ({ children }: { children: ReactNode }) => {
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    if (!isAuthenticated) {
      return;
    }

    const socket = io(apiBaseUrl, {
      transports: ["websocket", "polling"],
    });

    socket.on("schedule.updated", () => {
      queryClient.invalidateQueries({ queryKey: ["schedules"] });
      queryClient.invalidateQueries({ queryKey: ["schedule-requests"] });
      queryClient.invalidateQueries({ queryKey: ["audit-logs"] });
    });

    socket.on("request.created", () => {
      queryClient.invalidateQueries({ queryKey: ["schedule-requests"] });
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      queryClient.invalidateQueries({ queryKey: ["audit-logs"] });
    });

    socket.on("request.updated", () => {
      queryClient.invalidateQueries({ queryKey: ["schedule-requests"] });
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      queryClient.invalidateQueries({ queryKey: ["audit-logs"] });
    });

    socket.on("notification.created", () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    });

    return () => {
      socket.disconnect();
    };
  }, [isAuthenticated]);

  return children;
};
