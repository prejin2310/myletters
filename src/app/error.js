"use client";

import { useEffect } from "react";
import ErrorMessage from "@/components/ui/ErrorMessage";

export default function GlobalError({ error, reset }) {
  useEffect(() => { console.error(error); }, [error]);
  return <main className="momentia-site-error"><p>MOMENTIA / TEMPORARY PAUSE</p><h1>We hit a small<br /><em>pause.</em></h1><ErrorMessage error={error} /><button type="button" onClick={reset}>Try again</button></main>;
}
