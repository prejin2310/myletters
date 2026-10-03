"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/auth/AuthProvider";
import { resolveInvitationDraft } from "@/lib/services/invitationService";
import { useToast } from "@/components/ui/ToastProvider";

function getDraftError(error) {
  const code = error?.code || "";
  if (["unavailable", "failed-precondition", "deadline-exceeded", "auth/network-request-failed"].includes(code)) {
    return "We're having trouble connecting. Please check your connection.";
  }
  return "We couldn't prepare your invitation. Please try again.";
}

export default function DraftShell({ templateId, templateName }) {
  const router = useRouter();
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

  return <main className="grid min-h-svh place-items-center bg-surface-subtle px-6 text-center"><div><p className="text-[10px] font-bold uppercase tracking-[.18em] text-rose">{templateName}</p><h1 className="mt-4 font-serif text-5xl leading-none text-foreground">Draft</h1><p className="mt-4 text-sm text-muted-foreground">Draft ready</p><button type="button" onClick={() => router.push(`/customize/${templateId}`)} className="mt-7 min-h-11 rounded-xl bg-primary px-5 py-3 text-sm font-bold text-white transition hover:bg-primary-hover">Continue editing</button></div></main>;
}
