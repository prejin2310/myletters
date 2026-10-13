"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

export default function NavigationFeedback() {
  const pathname = usePathname();
  const [pending, setPending] = useState(false);

  useEffect(() => { setPending(false); globalThis.document.body.classList.remove("is-route-pending"); }, [pathname]);
  useEffect(() => {
    const onClick = (event) => {
      const link = event.target?.closest?.("a[href]");
      if (!link || event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || link.target === "_blank" || link.hasAttribute("download")) return;
      const href = link.getAttribute("href");
      if (!href?.startsWith("/") || href.startsWith("//") || href === globalThis.location.pathname) return;
      setPending(true);
      globalThis.document.body.classList.add("is-route-pending");
    };
    globalThis.document.addEventListener("click", onClick, true);
    return () => globalThis.document.removeEventListener("click", onClick, true);
  }, []);

  return pending ? <div className="momentia-route-progress" role="status" aria-label="Opening page"><i /></div> : null;
}
