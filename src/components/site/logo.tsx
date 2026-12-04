import { Link } from "@tanstack/react-router";
import logoUrl from "@/assets/urquiza-tech-logo.png";
import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return <img src={logoUrl} alt="Urquiza Tech" className={cn("h-9 w-auto", className)} width={1566} height={1255} />;
}

export function Logo({ className, compact = false }: { className?: string; compact?: boolean }) {
  return (
    <Link to="/" className={cn("flex items-center gap-2.5", className)} aria-label="Urquiza Tech — inicio">
      <LogoMark />
      {!compact && (
        <span className="flex flex-col leading-none">
          <span className="font-display text-lg font-bold tracking-tight">
            Urquiza <span className="text-gradient-brand">Tech</span>
          </span>
          <span className="font-mono text-[0.6rem] uppercase tracking-[0.2em] text-muted-foreground">
            Servicio técnico
          </span>
        </span>
      )}
    </Link>
  );
}
