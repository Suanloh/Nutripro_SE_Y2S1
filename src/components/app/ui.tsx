import { Link } from "@tanstack/react-router";
import { ArrowLeft, Search, X } from "lucide-react";
import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode } from "react";

import { cn } from "@/lib/utils";

export type Tone = "ink" | "green" | "orange" | "blue" | "yellow" | "white" | "cream" | "red";

export const TONE: Record<Tone, string> = {
  ink: "bg-foreground text-background",
  green: "bg-primary text-primary-foreground",
  orange: "bg-streak text-streak-foreground",
  blue: "bg-campus text-campus-foreground",
  yellow: "bg-alert text-alert-foreground",
  white: "bg-card text-card-foreground",
  cream: "bg-background text-foreground",
  red: "bg-destructive text-destructive-foreground",
};

/** A flat, full-width colour panel closed by a 2px ink line. */
export function Block({ tone = "cream", className, children }: { tone?: Tone; className?: string; children: ReactNode }) {
  return <section className={cn(TONE[tone], "border-b-2 border-foreground p-4", className)}>{children}</section>;
}

export function Micro({ className, children }: { className?: string; children: ReactNode }) {
  return <p className={cn("micro", className)}>{children}</p>;
}

export function Num({ className, children }: { className?: string; children: ReactNode }) {
  return <span className={cn("font-bold leading-none tracking-tight tabular-nums", className)}>{children}</span>;
}

export const BTN =
  "inline-flex min-h-11 items-center justify-center gap-2 border-2 border-foreground px-4 py-2.5 text-sm font-bold uppercase tracking-wider transition-transform active:translate-x-0.5 active:translate-y-0.5 disabled:pointer-events-none disabled:opacity-40 focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring";

export function Btn({
  tone = "ink",
  className,
  type = "button",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { tone?: Tone }) {
  return <button type={type} className={cn(BTN, TONE[tone], className)} {...props} />;
}

export function Bar({ value, max, tone = "green", label }: { value: number; max: number; tone?: Tone; label: string }) {
  const p = max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0;
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(p)}
      className="h-4 w-full border-2 border-foreground bg-card"
    >
      <div className={cn("h-full", TONE[tone])} style={{ width: `${p}%` }} />
    </div>
  );
}

export function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "micro shrink-0 border-2 border-foreground px-3 py-2 focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring",
        active ? TONE.ink : TONE.white,
      )}
    >
      {children}
    </button>
  );
}

export function Segmented<T extends string>({
  options,
  value,
  onChange,
  label,
  activeTone = "ink",
}: {
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  label: string;
  activeTone?: Tone;
}) {
  return (
    <div role="group" aria-label={label} className="flex border-2 border-foreground">
      {options.map((o, i) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={o.value === value}
          onClick={() => onChange(o.value)}
          className={cn(
            "micro min-h-11 min-w-0 flex-1 px-1 py-2 focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-inset",
            i > 0 && "border-l-2 border-foreground",
            o.value === value ? TONE[activeTone] : TONE.white,
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export const INPUT =
  "w-full border-2 border-foreground bg-card px-3 py-2.5 text-base font-medium text-foreground placeholder:text-muted-foreground focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring";

export function Field({
  label,
  className,
  suffix,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { label: string; suffix?: string }) {
  return (
    <label className={cn("block", className)}>
      <span className="micro mb-1 block">{label}</span>
      <span className="relative block">
        <input className={cn(INPUT, suffix && "pr-12")} {...props} />
        {suffix ? <span className="micro pointer-events-none absolute right-3 top-1/2 -translate-y-1/2">{suffix}</span> : null}
      </span>
    </label>
  );
}

export function SearchBar({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder: string }) {
  return (
    <label className="relative block">
      <span className="sr-only">{placeholder}</span>
      <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2" aria-hidden />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={cn(INPUT, "pl-9")}
      />
    </label>
  );
}

export function PageHeader({ title, kicker, back, tone = "cream" }: { title: string; kicker?: string; back?: boolean; tone?: Tone }) {
  return (
    <header className={cn(TONE[tone], "flex items-center gap-3 border-b-2 border-foreground px-4 py-3")}>
      {back ? (
        <Link to="/home" aria-label="Back to home" className="grid size-10 shrink-0 place-items-center border-2 border-foreground bg-card text-foreground">
          <ArrowLeft className="size-5" aria-hidden />
        </Link>
      ) : null}
      <div className="min-w-0">
        {kicker ? <Micro>{kicker}</Micro> : null}
        <h1 className="truncate text-2xl font-bold uppercase leading-tight tracking-tight">{title}</h1>
      </div>
    </header>
  );
}

/** Full-screen panel inside the phone frame. */
export function Sheet({ title, tone = "ink", onClose, children }: { title: string; tone?: Tone; onClose: () => void; children: ReactNode }) {
  return (
    <div role="dialog" aria-modal="true" aria-label={title} className="absolute inset-0 z-40 flex flex-col bg-background">
      <div className={cn(TONE[tone], "flex items-center justify-between gap-3 border-b-2 border-foreground px-4 py-3")}>
        <h2 className="min-w-0 truncate text-lg font-bold uppercase tracking-tight">{title}</h2>
        <button type="button" onClick={onClose} aria-label="Close" className="grid size-10 shrink-0 place-items-center border-2 border-foreground bg-card text-foreground">
          <X className="size-5" aria-hidden />
        </button>
      </div>
      <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto">{children}</div>
    </div>
  );
}

export function Banner({ tone = "yellow", children, onClose }: { tone?: Tone; children: ReactNode; onClose?: () => void }) {
  return (
    <div role="status" className={cn(TONE[tone], "flex items-start gap-3 border-b-2 border-foreground px-4 py-3")}>
      <div className="min-w-0 flex-1 text-sm font-bold">{children}</div>
      {onClose ? (
        <button type="button" onClick={onClose} aria-label="Dismiss" className="shrink-0">
          <X className="size-5" aria-hidden />
        </button>
      ) : null}
    </div>
  );
}

export function initials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w.charAt(0).toUpperCase())
    .join("");
}
