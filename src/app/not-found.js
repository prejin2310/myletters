import Link from "next/link";

export default function NotFound() {
  return <main className="momentia-not-found"><div className="not-found-art" aria-hidden="true"><i /><i /><span>M</span></div><p>404 / NOT FOUND</p><h1>This invitation<br /><em>is not  here.</em></h1><span>It may have moved, expired, or the link may be incomplete.</span><div><Link href="/">Go to Momentia</Link><Link href="/invitations">Browse templates</Link></div></main>;
}
