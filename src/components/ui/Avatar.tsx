import { cn, initials } from "@/lib/utils";

export function Avatar({
  src,
  name,
  size = 40,
  className,
}: {
  src?: string | null;
  name?: string | null;
  size?: number;
  className?: string;
}) {
  const dim = `${size}px`;
  if (src) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt={name ?? "Member avatar"}
        width={size}
        height={size}
        style={{ width: dim, height: dim }}
        className={cn(
          "rounded-full object-cover ring-2 ring-white shadow-card",
          className,
        )}
      />
    );
  }
  return (
    <div
      style={{ width: dim, height: dim }}
      className={cn(
        "flex items-center justify-center rounded-full bg-brand-100 font-semibold text-brand-700 ring-2 ring-white",
        className,
      )}
      aria-label={name ?? "Member"}
    >
      {initials(name)}
    </div>
  );
}
