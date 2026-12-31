import { useId, type ReactNode } from "react";

type PatternCardProps = {
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
};

export function PatternCard({
  eyebrow,
  title,
  description,
  children,
}: PatternCardProps) {
  const titleId = useId();

  return (
    <section
      className="analysis-section analysis-stat-card"
      aria-labelledby={titleId}
    >
      <p className="analysis-card-eyebrow">{eyebrow}</p>
      <h2 id={titleId}>{title}</h2>
      {children}
      <p className="mt-4 text-[11px] leading-relaxed text-slate-500">
        {description}
      </p>
    </section>
  );
}
