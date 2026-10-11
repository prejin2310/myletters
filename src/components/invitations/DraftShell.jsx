"use client";

import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/components/auth/AuthProvider";
import { resolveInvitationDraft } from "@/lib/services/invitationService";
import { useToast } from "@/components/ui/ToastProvider";
import InvitationEditor from "@/components/editor/InvitationEditor";
import { MAX_ACTIVE_DRAFTS } from "@/lib/invitationPolicy";

function getDraftError(error) {
  const code = error?.code || "";
  if (["unavailable", "failed-precondition", "deadline-exceeded", "auth/network-request-failed"].includes(code)) {
    return "We're having trouble connecting. Please check your connection.";
  }
  return "We couldn't prepare your invitation. Please try again.";
}

function isDraftLimitError(error) {
  return error?.code === "active-draft-limit-reached";
}

export default function DraftShell({ templateId, templateName }) {
  const toast = useToast();
  const { user, authReady } = useAuth();
  const [state, setState] = useState({ status: "loading", draft: null, error: "" });

  const resolveDraft = useCallback(async () => {
    if (!authReady || !user) return;
    setState({ status: "loading", draft: null, error: "" });
    try {
      const draft = await resolveInvitationDraft({ user, templateId });
      setState({ status: "ready", draft, error: "" });
    } catch (error) {
      console.error("Invitation draft resolution failed:", error);
      if (isDraftLimitError(error)) {
        const limit = error.limit || MAX_ACTIVE_DRAFTS;
        setState({ status: "limit", draft: null, error: `You already have ${limit} active drafts. Continue editing one of your existing invitations, or delete a draft before starting a new one.` });
        return;
      }
      const message = getDraftError(error);
      setState({ status: "error", draft: null, error: message });
      toast.error(message, "Could not prepare invitation");
    }
  }, [authReady, templateId, toast, user]);

  useEffect(() => { resolveDraft(); }, [resolveDraft]);

  if (state.status === "loading") {
    return <main className="grid min-h-svh place-items-center bg-surface-subtle px-6 text-center"><p className="text-sm text-muted-foreground" role="status">Preparing your invitation...</p></main>;
  }

  if (state.status === "error") {
    return <main className="grid min-h-svh place-items-center bg-surface-subtle px-6 text-center"><div><p className="text-sm text-muted-foreground" role="alert">{state.error}</p><button type="button" onClick={resolveDraft} className="mt-5 min-h-11 rounded-xl bg-primary px-5 py-3 text-sm font-bold text-white transition hover:bg-primary-hover">Retry</button></div></main>;
  }

  if (state.status === "limit") {
    return <main className="grid min-h-svh place-items-center bg-surface-subtle px-6 text-center"><div className="max-w-md"><p className="text-sm leading-6 text-foreground" role="alert">{state.error}</p><a href="/my-invitations" className="mt-5 inline-flex min-h-11 items-center rounded-xl bg-primary px-5 py-3 text-sm font-bold text-white transition hover:bg-primary-hover">View my invitations</a></div></main>;
  }

  return <InvitationEditor draft={state.draft} templateName={templateName} />;
}
