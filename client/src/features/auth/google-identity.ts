type GoogleCredentialResponse = {
  credential?: string;
};

type GoogleButtonOptions = {
  shape?: "rectangular";
  size?: "large";
  text?: "continue_with";
  theme?: "outline";
  type?: "standard";
  width?: number;
};

export type GoogleIdentityApi = {
  accounts: {
    id: {
      initialize: (options: {
        callback: (response: GoogleCredentialResponse) => void;
        client_id: string;
      }) => void;
      renderButton: (parent: HTMLElement, options: GoogleButtonOptions) => void;
    };
  };
};

declare global {
  interface Window {
    google?: GoogleIdentityApi;
  }
}

const googleScriptId = "google-identity-services";
const googleScriptUrl = "https://accounts.google.com/gsi/client";
const credentialListeners = new Set<(credential: string) => void>();

let googleScriptPromise: Promise<GoogleIdentityApi> | null = null;
let initializedClientId: string | null = null;

const getGoogleApi = (): GoogleIdentityApi => {
  if (!window.google) {
    throw new Error("Google Identity Services did not load.");
  }

  return window.google;
};

const loadGoogleScript = (): Promise<GoogleIdentityApi> => {
  if (window.google) {
    return Promise.resolve(window.google);
  }

  if (googleScriptPromise) {
    return googleScriptPromise;
  }

  googleScriptPromise = new Promise<GoogleIdentityApi>((resolve, reject) => {
    const existingScript = document.getElementById(
      googleScriptId,
    ) as HTMLScriptElement | null;
    const script = existingScript ?? document.createElement("script");

    const handleLoad = (): void => {
      try {
        resolve(getGoogleApi());
      } catch (error) {
        reject(error);
      }
    };
    const handleError = (): void => {
      googleScriptPromise = null;
      reject(new Error("Google Identity Services could not be loaded."));
    };

    script.addEventListener("load", handleLoad, { once: true });
    script.addEventListener("error", handleError, { once: true });

    if (!existingScript) {
      script.async = true;
      script.defer = true;
      script.id = googleScriptId;
      script.src = googleScriptUrl;
      document.head.appendChild(script);
    }
  });

  return googleScriptPromise;
};

export const initializeGoogleIdentity = async (
  clientId: string,
): Promise<GoogleIdentityApi> => {
  const google = await loadGoogleScript();

  if (initializedClientId && initializedClientId !== clientId) {
    throw new Error("Google Identity Services was initialized with another client ID.");
  }

  if (!initializedClientId) {
    google.accounts.id.initialize({
      callback: (response) => {
        if (!response.credential) {
          return;
        }

        credentialListeners.forEach((listener) => {
          listener(response.credential as string);
        });
      },
      client_id: clientId,
    });
    initializedClientId = clientId;
  }

  return google;
};

export const subscribeToGoogleCredential = (
  listener: (credential: string) => void,
): (() => void) => {
  credentialListeners.add(listener);

  return () => {
    credentialListeners.delete(listener);
  };
};

export const getGoogleClientDebugText = (
  clientId: string,
  origin: string,
): string => {
  const prefix = clientId.slice(0, 8);
  const suffix = clientId.slice(-12);

  return `Origin: ${origin}. Client ID: ${prefix}...${suffix}. Check Authorized JavaScript origins in Google Cloud.`;
};

export const resetGoogleIdentityForTests = (): void => {
  credentialListeners.clear();
  googleScriptPromise = null;
  initializedClientId = null;
};
