"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import Button from "@/components/ui/Button";
import AuthModal from "@/components/auth/AuthModal";
import { useAuth } from "@/components/auth/AuthProvider";

export default function TemplateEditButton({ template }) {
  const router = useRouter();
  const { user, profileComplete } = useAuth();
  const [open, setOpen] = useState(false);
  const destination = `/customize/${template.slug}`;
  const close = useCallback(() => setOpen(false), []);

  function handleEdit() {
    if (user && profileComplete) {
      router.push(destination);
    } else {
      setOpen(true);
    }
  }

  function handleComplete() {
    setOpen(false);
    router.push(destination);
  }

  return (
    <>
      <Button type="button" onClick={handleEdit} className="flex-1">Edit this template</Button>
      <AuthModal open={open} onClose={close} onComplete={handleComplete} />
    </>
  );
}
