"use client";
import { useEffect, useRef } from 'react';
import TemplateRenderer from '@/invitation-templates/TemplateRenderer';
import { getInvitationTemplate } from '@/invitation-templates/registry';
import styles from './PreviewPane.module.css';
export default function PreviewPane({ templateId, invitation, mode = 'editor', onSelectRegion, config }) {
  const ref = useRef(null);
  const fields = config || getInvitationTemplate(templateId)?.editorConfig || [];
  useEffect(() => {
    if (mode !== 'editor' || !ref.current) return;
    const root = ref.current;
    const targets = new Set(fields.flatMap(section => section.fields || []).map(field => field.previewTarget).filter(Boolean));
    const cleanups = [];
    for (const node of root.querySelectorAll('[data-preview-target]')) {
      const id = node.dataset.previewTarget;
      if (!targets.has(id) && !id.startsWith('event-') && !['contacts-v4', 'note-v4', 'symbol-v4', 'portraits-v4'].includes(id)) continue;
      // A structural scene can contain several editable details; outline its child details.
      if (node.matches('section') && node.querySelector('[data-preview-target]')) continue;
      const old = ['role', 'tabindex', 'aria-label'].map(key => [key, node.getAttribute(key)]);
      node.setAttribute('data-direct-edit', 'true'); node.setAttribute('role', 'button'); node.setAttribute('tabindex', '0');
      const label = fields.flatMap(section => section.fields).find(field => field.previewTarget === id)?.label || 'detail';
      node.setAttribute('aria-label', `Edit ${label}`);
      cleanups.push(() => { node.removeAttribute('data-direct-edit'); old.forEach(([key, value]) => value === null ? node.removeAttribute(key) : node.setAttribute(key, value)); });
    }
    const select = event => { const node = event.target.closest('[data-direct-edit]'); if (!node || !root.contains(node)) return; if (event.type === 'keydown' && !['Enter', ' '].includes(event.key)) return; event.preventDefault(); event.stopPropagation(); onSelectRegion?.(node.dataset.previewTarget); };
    root.addEventListener('click', select, true); root.addEventListener('keydown', select, true);
    return () => { cleanups.forEach(clean => clean()); root.removeEventListener('click', select, true); root.removeEventListener('keydown', select, true); };
  }, [fields, invitation, mode, onSelectRegion]);
  return <div ref={ref} className={mode === 'editor' ? styles.editing : styles.full}><TemplateRenderer templateId={templateId} invitation={invitation} mode={mode} /></div>;
}
