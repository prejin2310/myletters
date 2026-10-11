"use client";

import { useRouter } from "next/navigation";
import Button from "@/components/ui/Button";
import { useAuth } from "@/components/auth/AuthProvider";

export default function TemplateEditButton({ template, label = "Edit this template", className = "flex-1" }) {
  const router = useRouter();
  const { user, profileComplete } = useAuth();
  const destination = `/customize/${template.slug}`;

  function handleEdit() {
    if (user && profileComplete) {
      router.push(destination);
    } else if (user) {
      router.push(`/onboarding?returnTo=${encodeURIComponent(destination)}`);
    } else {
      router.push(`/login?returnTo=${encodeURIComponent(destination)}`);
    }
  }

  return <Button type="button" onClick={handleEdit} className={className}>{label}</Button>;
}
