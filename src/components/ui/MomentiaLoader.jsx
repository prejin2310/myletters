"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

export default function MomentiaLoader({ route = false, inline = false, message = "Preparing something beautiful" }) {
  const initialPath = useRef(usePathname()).current;
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (inline) { setVisible(true); return undefined; }
    if (route) {
      const timer = globalThis.setTimeout(() => setVisible(true), 280);
      return () => globalThis.clearTimeout(timer);
    }
    if (initialPath !== "/") return undefined;
    setVisible(true);
    const timer = globalThis.setTimeout(() => setVisible(false), 4000);
    return () => globalThis.clearTimeout(timer);
  }, [route]);
  if (!visible) return null;
  return <div className={`momentia-loader ${route ? "momentia-loader--route" : ""} ${inline ? "momentia-loader--inline" : ""}`} role="status" aria-label="Loading Momentia"><div className="momentia-loader-mark" aria-hidden="true"><svg viewBox="0 0 32 32" fill="none"><path d="M5 26V6l11 12L27 6v20" stroke="currentColor" strokeWidth="4" strokeLinecap="square" strokeLinejoin="miter" /></svg></div><p>Momentia</p><span>{message}</span></div>;
}
