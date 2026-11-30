/**
 * Card — Reusable card wrapper with optional hover effect.
 *
 * Props:
 *  - children: card content
 *  - hover: boolean — add hover lift effect (default false)
 *  - className: extra classes
 *  - padding: "sm" | "md" | "lg" (default "md")
 */
const paddings = {
  sm: "p-4",
  md: "p-6",
  lg: "p-8",
};

export default function Card({
  children,
  hover = false,
  className = "",
  padding = "md",
}) {
  return (
    <div
      className={`
        bg-white rounded-xl border border-neutral-200
        shadow-[var(--shadow-card)]
        ${hover ? "transition-all duration-300 hover:shadow-[var(--shadow-card-hover)] hover:-translate-y-1" : ""}
        ${paddings[padding]}
        ${className}
      `}
    >
      {children}
    </div>
  );
}
