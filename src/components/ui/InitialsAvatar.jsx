function initialsFrom(user, profile) {
  const source = (profile?.name || user?.displayName || user?.email || "").trim();
  if (!source) return "";
  const words = source.split(/\s+/).filter(Boolean);
  return words.length > 1 ? `${words[0][0]}${words.at(-1)[0]}`.toUpperCase() : words[0][0].toUpperCase();
}

export default function InitialsAvatar({ user, profile, size = "md", className = "" }) {
  const sizes = { sm: "h-9 w-9 text-xs", md: "h-10 w-10 text-xs", lg: "h-12 w-12 text-sm", xl: "h-16 w-16 text-lg" };
  const initials = initialsFrom(user, profile);
  return <span className={`grid shrink-0 place-items-center rounded-full border border-primary/10 bg-blush-soft font-semibold text-primary ${sizes[size] || sizes.md} ${className}`} aria-label={initials ? `Profile initials ${initials}` : "Profile"}>{initials || <span aria-hidden="true">○</span>}</span>;
}

export { initialsFrom };
