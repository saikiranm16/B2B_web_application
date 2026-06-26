import Link from "next/link";
import { Layers3 } from "lucide-react";
import { cn } from "@/lib/utils";

type LogoProps = {
  href?: string;
  compact?: boolean;
  className?: string;
  markClassName?: string;
  textClassName?: string;
};

export function Logo({
  href,
  compact = false,
  className,
  markClassName,
  textClassName,
}: LogoProps) {
  const content = (
    <span className={cn("inline-flex items-center gap-3", className)}>
      <span
        className={cn(
          "logo-mark relative flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-white shadow-md shadow-slate-900/15 ring-1 ring-white/20",
          markClassName
        )}
      >
        <Layers3 className="h-5 w-5" />
        <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border border-white/70 bg-[#b88a35]" />
      </span>
      {!compact && (
        <span className={cn("leading-none", textClassName)}>
          <span className="block text-lg font-semibold tracking-normal text-slate-950">
            ProcureLink
          </span>
          <span className="mt-1 block text-[10px] font-semibold uppercase tracking-[0.24em] text-slate-500">
            Market Network
          </span>
        </span>
      )}
    </span>
  );

  if (!href) return content;

  return (
    <Link href={href} aria-label="ProcureLink home">
      {content}
    </Link>
  );
}
