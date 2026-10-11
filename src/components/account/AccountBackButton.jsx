"use client";

import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";

export default function AccountBackButton() {
  const router = useRouter();
  return <button type="button" className="account-back" onClick={() => router.back()}><ArrowLeft size={15} /> Back</button>;
}
