import { cn } from "@/lib/utils";

// The salon chair mark (the same drawing as public/favicon.svg) with the name. One logo everywhere.
export default function Logo({ onDark }: { onDark?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2">
      <svg viewBox="0 0 32 32" aria-hidden="true" fill="currentColor" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" className={cn("h-7 w-7 shrink-0", onDark ? "text-primary-foreground" : "text-accent")}>
        <path fill="none" strokeWidth="5" d="M6.500 4.500 9.500 17" />
        <path stroke="none" d="M7 15.500h17a2.500 2.500 0 0 1 0 5H9z" />
        <path fill="none" strokeWidth="2.500" d="M10 11h12v5" />
        <path fill="none" strokeWidth="2.500" d="m23.500 19.500 2.500 6h4" />
        <path stroke="none" d="M13.500 20h4v7h-4z" />
        <path stroke="none" d="M8 30.500c0-3 3.400-4.500 7.500-4.500s7.500 1.500 7.500 4.500z" />
      </svg>
      <span className="inline-flex items-baseline gap-1 whitespace-nowrap leading-none">
        <span className={cn("text-3xl", !onDark && "text-accent")} style={{ fontFamily: "Parisienne, cursive" }}>Beauty</span>{" "}
        <span className="text-[11px] font-medium uppercase tracking-[0.22em]" style={{ fontFamily: "Jost, sans-serif" }}>Connect</span>
      </span>
    </span>
  );
}
