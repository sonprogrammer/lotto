type ChanceStatusBadgeProps = { status: "많음" | "적음" };

export function ChanceStatusBadge({ status }: ChanceStatusBadgeProps) {
  return (
    <span
      className={`rounded-full px-1.5 py-0.5 text-[10px] leading-none font-semibold whitespace-nowrap ${status === "많음" ? "bg-amber-100 text-amber-900" : "bg-sky-100 text-sky-900"}`}
    >
      {status}
    </span>
  );
}
