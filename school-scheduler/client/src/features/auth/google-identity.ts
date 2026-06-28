import { useEffect, useState } from "react";

type GoogleCredentialResponse = {
  credential?: string;
};

type GooglePromptNotification = {
  isDismissedMoment?: () => boolean;
  isNotDisplayed?: () => boolean;
  isSkippedMoment?: () => boolean;
};

type GoogleIdentityApi = {
  accounts: {
    id: {
      initialize: (options: {
        callback: (response: GoogleCredentialResponse) => void;
        client_id: string;
      }) => void;
      prompt: (callback?: (notification: GooglePromptNotification) => void) => void;
    };
  };
};

declare global {
  interface Window {
    google?: GoogleIdentityApi;
  }
}

const googleScriptUrl = "https://accounts.google.com/gsi/client";

export const useGoogleIdentity = ({
  clientId,
  onCredential,
}: {
  clientId: string | undefined;
  onCredential: (credential: string) => void;
}) => {
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    if (!clientId) {
      setIsReady(false);
      return undefined;
    }

    const initializeGoogle = () => {
      window.google?.accounts.id.initialize({
        callback: (response) => {
          if (response.credential) {
            onCredential(response.credential);
          }
        },
        client_id: clientId,
      });
      setIsReady(Boolean(window.google));
    };

    const existingScript = document.querySelector<HTMLScriptElement>(
      `script[src="${googleScriptUrl}"]`,
    );

    if (existingScript) {
      if (window.google) {
        initializeGoogle();
      } else {
        existingScript.addEventListener("load", initializeGoogle, { once: true });
      }

      return () => {
        existingScript.removeEventListener("load", initializeGoogle);
      };
    }

    const script = document.createElement("script");
    script.async = true;
    script.defer = true;
    script.src = googleScriptUrl;
    script.addEventListener("load", initializeGoogle, { once: true });
    document.head.appendChild(script);

    return () => {
      script.removeEventListener("load", initializeGoogle);
    };
  }, [clientId, onCredential]);

  const prompt = (onUnavailable: () => void): void => {
    if (!clientId || !window.google) {
      onUnavailable();
      return;
    }

    window.google.accounts.id.prompt((notification) => {
      const unavailable =
        notification.isNotDisplayed?.() ||
        notification.isSkippedMoment?.() ||
        notification.isDismissedMoment?.();

      if (unavailable) {
        onUnavailable();
      }
    });
  };

  return {
    isConfigured: Boolean(clientId),
    isReady,
    prompt,
  };
};
