import { ApiClientError } from "@/lib/api";

export const normalizeInvitationToken = (input: string): string => {
  const trimmedInput = input.trim();

  if (!trimmedInput) {
    throw new ApiClientError(
      400,
      "INVALID_INVITE_FORMAT",
      "Enter an invitation token or invitation URL.",
    );
  }

  if (/^https?:\/\//i.test(trimmedInput)) {
    let invitationUrl: URL;

    try {
      invitationUrl = new URL(trimmedInput);
    } catch {
      throw new ApiClientError(
        400,
        "INVALID_INVITE_FORMAT",
        "The invitation URL is invalid.",
      );
    }

    const token =
      invitationUrl.searchParams.get("invitation") ??
      invitationUrl.searchParams.get("token");

    if (!token?.trim()) {
      throw new ApiClientError(
        400,
        "INVALID_INVITE_FORMAT",
        "The invitation URL does not contain a token.",
      );
    }

    return token.trim();
  }

  return trimmedInput;
};

type ClipboardWriter = {
  writeText: (value: string) => Promise<void>;
};

type SelectableInput = {
  focus: () => void;
  select: () => void;
  setSelectionRange?: (start: number, end: number) => void;
  value: string;
};

export const copyInvitationLink = async ({
  clipboard,
  input,
  link,
}: {
  clipboard?: ClipboardWriter;
  input: SelectableInput;
  link: string;
}): Promise<"copied" | "selected"> => {
  try {
    if (clipboard) {
      await clipboard.writeText(link);
      return "copied";
    }
  } catch {
    // Selection fallback below supports insecure local HTTP and denied permissions.
  }

  input.focus();
  input.select();
  input.setSelectionRange?.(0, input.value.length);

  return "selected";
};

export const getInvitationAcceptErrorMessage = (error: unknown): string => {
  if (!(error instanceof ApiClientError)) {
    return "The invitation could not be accepted.";
  }

  switch (error.code) {
    case "INVALID_INVITE_FORMAT":
      return error.message;
    case "INVITATION_EXPIRED":
      return "This invitation has expired.";
    case "INVITATION_ALREADY_USED":
      return "This invitation has already been used.";
    case "ALREADY_SCHOOL_MEMBER":
      return "You are already a member of this institution.";
    case "AUTH_REQUIRED":
    case "AUTH_INVALID":
      return "Log in before accepting this invitation.";
    case "NETWORK_ERROR":
      return "Unable to reach the server. Check your connection and try again.";
    default:
      return error.message;
  }
};
