/**
 * Badge — Small label for status, tags, or categories.
 *
 * Props:
 *  - children: badge text
 *  - variant: "primary" | "accent" | "success" | "warning" | "error" | "neutral" (default "primary")
 *  - className: extra classes
 */
const variants = {
  primary: "bg-primary-100 text-primary-700",
  accent: "bg-accent-100 text-accent-700",
  success: "bg-emerald-100 text-emerald-700",
  warning: "bg-amber-100 text-amber-700",
  error: "bg-red-100 text-red-700",
  neutral: "bg-neutral-100 text-neutral-600",
};

export default function Badge({
  children,
  variant = "primary",
  className = "",
}) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${variants[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
