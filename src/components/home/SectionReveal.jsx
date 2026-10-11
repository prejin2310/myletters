"use client";

import { useEffect, useRef, useState } from "react";

export default function SectionReveal({ children, className = "", as: Tag = "div", ...props }) {
  const nodeRef = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = nodeRef.current;
    if (!node) return undefined;
    if (globalThis.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setVisible(true);
      return undefined;
    }
    const observer = new globalThis.IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setVisible(true);
      observer.disconnect();
    }, { threshold: 0.14, rootMargin: "0px 0px -8%" });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return <Tag ref={nodeRef} className={`reveal-section ${visible ? "is-visible" : ""} ${className}`} {...props}>{children}</Tag>;
}
