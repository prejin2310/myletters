"use client";

import { useEffect, useRef } from "react";
import TemplateRenderer from "@/invitation-templates/TemplateRenderer";
import styles from "./PreviewPane.module.css";

export default function PreviewPane({ templateId, invitation, mode, viewport = "desktop", activeTarget, navigation }) {
  const paneRef = useRef(null);
  const currentHighlight = useRef(null);

  useEffect(() => {
    if (mode !== "editing" || !activeTarget || !navigation) return;
    const pane = paneRef.current;
    const target = [...pane.querySelectorAll("[data-preview-target]")].find((element) => element.dataset.previewTarget === activeTarget);
    if (!target) return;
    currentHighlight.current?.removeAttribute("data-editor-active");
    target.setAttribute("data-editor-active", "true");
    currentHighlight.current = target;

    const motion = globalThis.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth";
    const scrollParent = pane.closest("[data-preview-scroll]");
    if (scrollParent && globalThis.getComputedStyle(scrollParent).overflowY === "auto") {
      const parentBox = scrollParent.getBoundingClientRect();
      const targetBox = target.getBoundingClientRect();
      scrollParent.scrollTo({ top: scrollParent.scrollTop + targetBox.top - parentBox.top - 90, behavior: motion });
    } else {
      target.scrollIntoView({ behavior: motion, block: "center" });
    }
  }, [activeTarget, navigation, mode]);

  return (
    <div ref={paneRef} className={mode === "full" ? styles.full : styles.editing}>
      <div className={`${mode === "full" ? styles.fullCanvas : styles.editingCanvas} ${viewport === "mobile" ? styles.mobileCanvas : ""}`}>
        <TemplateRenderer templateId={templateId} invitation={invitation} />
      </div>
    </div>
  );
}
