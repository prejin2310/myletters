const variants = {
  primary: "bg-primary text-primary-foreground shadow-[0_8px_18px_rgba(108,28,55,.14)] hover:bg-primary-hover hover:shadow-[0_10px_22px_rgba(108,28,55,.2)]",
  secondary: "bg-blush-soft text-primary-deep hover:bg-blush",
  outline: "border border-primary text-primary hover:bg-primary hover:text-primary-foreground",
  ghost: "text-primary hover:bg-blush-soft"
};

export default function Button({ children, variant = "primary", className = "", ...props }) {
  if (props.href) {
    return (
      <a
        className={`inline-flex min-h-11 items-center justify-center rounded-full px-5 py-3 text-sm font-semibold transition-all duration-200 ${variants[variant] ?? variants.primary} ${className}`}
        {...props}
      >
        {children}
      </a>
    );
  }

  return (
    <button
      className={`inline-flex min-h-11 items-center justify-center rounded-full px-5 py-3 text-sm font-semibold transition-all duration-200 ${variants[variant] ?? variants.primary} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

