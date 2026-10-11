"use client";

import { useEffect } from "react";
import ErrorMessage from "@/components/ui/ErrorMessage";

export default function GlobalError({ error, reset }) {
  useEffect(() => { console.error(error); }, [error]);
  return <main className="grid min-h-svh place-items-center bg-[#f7f6f3] p-5"><section className="w-full max-w-md border border-[#ddd6d5] bg-white p-7 shadow-[0_20px_55px_rgba(73,25,42,.12)]"><p className="font-mono text-[10px] font-bold uppercase tracking-[.18em] text-primary">Momentia</p><h1 className="mt-3 font-serif text-4xl leading-none text-[#2b2528]">We hit a small pause.</h1><ErrorMessage error={error} className="mt-6" /><button type="button" onClick={reset} className="mt-6 min-h-11 bg-primary px-5 font-mono text-xs font-bold uppercase tracking-[.1em] text-white hover:bg-primary-hover">Try again</button></section></main>;
}
