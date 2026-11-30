/**
 * Button — Reusable button component with variants.
 *
 * Props:
 *  - children: button label / content
 *  - variant: "primary" | "secondary" | "outline" | "ghost" (default "primary")
 *  - size: "sm" | "md" | "lg" (default "md")
 *  - href: if provided, renders an anchor tag
 *  - className: extra classes
 *  - ...rest: any other props (onClick, type, disabled, etc.)
 */
import Link from "@/components/ui/RouterLink";

const variants = {
  primary:
    "bg-primary-600 hover:bg-primary-700 text-white shadow-sm hover:shadow-md",
  secondary:
    "bg-accent-500 hover:bg-accent-600 text-white shadow-sm hover:shadow-md",
  outline:
    "border-2 border-primary-600 text-primary-600 hover:bg-primary-50",
  ghost:
    "text-neutral-600 hover:text-primary-600 hover:bg-neutral-100",
};

const sizes = {
  sm: "px-4 py-2 text-sm",
  md: "px-6 py-2.5 text-base",
  lg: "px-8 py-3 text-lg",
};

export default function Button({
  children,
  variant = "primary",
  size = "md",
  href,
  className = "",
  ...rest
}) {
  const base =
    "inline-flex items-center justify-center font-medium rounded-lg transition-all duration-200 focus-ring cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed";

  const classes = `${base} ${variants[variant]} ${sizes[size]} ${className}`;

  if (href) {
    return (
      <Link href={href} className={classes} {...rest}>
        {children}
      </Link>
    );
  }

  return (
    <button className={classes} {...rest}>
      {children}
    </button>
  );
}
