import { getUserFacingError } from "@/lib/userErrors";

export default function ErrorMessage({ error, action = "general", title = "Something needs your attention", className = "" }) {
  const message = typeof error === "string" ? error : getUserFacingError(error, action);
  return <div className={`momentia-error ${className}`} role="alert"><span aria-hidden="true">!</span><div><strong>{title}</strong><p>{message}</p></div></div>;
}
