"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useState } from "react";
import Link from "next/link";
import TemplateCard from "@/components/shared/TemplateCard";

const DESKTOP_PAGE_SIZE = 8;
const MOBILE_PAGE_SIZE = 6;

export default function CollectionShowcase({ templates }) {
  const [page, setPage] = useState(0); const [pageSize, setPageSize] = useState(DESKTOP_PAGE_SIZE); useEffect(() => { const media = globalThis.matchMedia("(max-width: 767px)"); const update = () => setPageSize(media.matches ? MOBILE_PAGE_SIZE : DESKTOP_PAGE_SIZE); update(); media.addEventListener("change", update); return () => media.removeEventListener("change", update); }, []); const pages = Math.max(1, Math.ceil(templates.length / pageSize)); const visible = templates.slice(page * pageSize, page * pageSize + pageSize); const go = (value) => setPage(Math.min(Math.max(value, 0), pages - 1));
  return <div className="collection-white"><div className="collection-white-intro"><h2><b>02 /</b> <span>Choose a design</span> <em>that feels yours.</em></h2><Link href="/invitations" className="collection-view-all">View All Templates <ChevronRight size={16} /></Link></div><div className="collection-card-page" aria-live="polite">{visible.map((template) => <TemplateCard key={template.id} template={template} />)}</div><nav className="collection-card-pagination" aria-label="Invitation pages"><button type="button" onClick={() => go(page - 1)} disabled={page === 0} aria-label="Previous page"><ChevronLeft size={17} /></button><div>{Array.from({ length: pages }, (_, index) => <button key={index} type="button" className={index === page ? "is-active" : ""} onClick={() => go(index)} aria-label={`Page ${index + 1}`} aria-current={index === page ? "page" : undefined}>{String(index + 1).padStart(2, "0")}</button>)}</div><button type="button" onClick={() => go(page + 1)} disabled={page === pages - 1} aria-label="Next page"><ChevronRight size={17} /></button></nav></div>;
}
