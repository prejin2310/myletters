"use client";

import { useEffect, useRef } from "react";
import TemplateRenderer from "@/invitation-templates/TemplateRenderer";
import styles from "./PreviewPane.module.css";

export default function PreviewPane({ templateId, invitation, mode = "editor", viewport = "desktop", activeTarget, navigation, onSelectRegion, onChange, onFocus, user, invitationId }) {
  const paneRef = useRef(null);
  const currentHighlight = useRef(null);
  const isGuestMode = mode === "guest" || mode === "full";

  useEffect(() => {
    if (mode !== "editor" || !activeTarget || !navigation) return;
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

  const handleClick = (event) => {
    if (mode !== "editor" || !onSelectRegion) return;
    const target = event.target.closest?.("[data-preview-target]");
    if (!target || !paneRef.current?.contains(target)) return;
    const region = target.dataset.previewTarget;
    if (!region) return;
    if (target.closest("a")) event.preventDefault();
    onSelectRegion(region);
  };

  return (
    <div ref={paneRef} onClick={handleClick} className={`${isGuestMode ? styles.full : styles.editing} ${viewport === "mobile" ? styles.mobileMode : ""}`}>
      <div className={`${isGuestMode ? styles.fullCanvas : styles.editingCanvas} ${viewport === "mobile" ? styles.mobileCanvas : ""}`}>
        <TemplateRenderer templateId={templateId} invitation={invitation} mode={mode} onSelectRegion={onSelectRegion} onChange={onChange} onFocus={onFocus} user={user} invitationId={invitationId} />
      </div>
    </div>
  );
}
