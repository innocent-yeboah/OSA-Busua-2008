import Link from "next/link";
import { config } from "@/lib/config";
import { cn } from "@/lib/utils";

export function Logo({
  variant = "dark",
  size = "md",
  href = "/",
  className,
}: {
  variant?: "light" | "dark";
  size?: "sm" | "md" | "lg";
  href?: string;
  className?: string;
}) {
  const sizes = {
    sm: { box: "h-8 w-8 text-sm", text: "text-sm" },
    md: { box: "h-10 w-10 text-base", text: "text-base" },
    lg: { box: "h-12 w-12 text-lg", text: "text-lg" },
  } as const;
  const colors =
    variant === "light"
      ? "text-white"
      : "text-brand-700";
  return (
    <Link
      href={href}
      className={cn(
        "inline-flex items-center gap-2.5 font-display font-bold",
        colors,
        className,
      )}
      aria-label={config.appName}
    >
      <span
        className={cn(
          "flex items-center justify-center rounded-xl bg-gradient-to-br from-brand-600 to-brand-800 font-display font-bold text-white shadow-soft",
          sizes[size].box,
        )}
      >
        OSA
      </span>
      <span className="flex flex-col leading-tight">
        <span className={sizes[size].text}>{config.appName}</span>
        <span className="text-[10px] font-medium uppercase tracking-widest opacity-70">
          Year Group 2008
        </span>
      </span>
    </Link>
  );
}
