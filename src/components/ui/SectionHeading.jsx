/**
 * SectionHeading — Consistent section header with subtitle.
 *
 * Props:
 *  - title: section title
 *  - subtitle: optional description
 *  - centered: boolean (default true)
 *  - className: extra classes
 */
export default function SectionHeading({
  title,
  subtitle,
  centered = true,
  className = "",
}) {
  return (
    <div className={`mb-12 ${centered ? "text-center" : ""} ${className}`}>
      <h2 className="text-3xl md:text-4xl font-bold text-neutral-900 mb-4">
        {title}
      </h2>
      {subtitle && (
        <p className="text-lg text-neutral-500 max-w-2xl mx-auto leading-relaxed">
          {subtitle}
        </p>
      )}
    </div>
  );
}
