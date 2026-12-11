import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";

export type ButtonVariant = "primary" | "secondary" | "quiet" | "danger" | "on-accent" | "on-accent-outline";
export type ButtonSize = "md" | "sm";

const base =
  "inline-flex items-center justify-center gap-2 rounded-pill border-[1.5px] font-semibold text-small no-underline " +
  "cursor-pointer select-none transition-[background-color,color,border-color,transform] duration-fast ease-out " +
  "ui-hover:-translate-y-px active:translate-y-0 " +
  "disabled:cursor-not-allowed disabled:opacity-50 disabled:translate-y-0 aria-disabled:cursor-not-allowed aria-disabled:opacity-50";

const variants: Record<ButtonVariant, string> = {
  primary: "bg-accent text-on-accent border-transparent ui-hover:bg-accent-hover",
  secondary: "bg-transparent text-text border-text ui-hover:bg-surface-2",
  quiet: "bg-transparent text-accent-text border-transparent ui-hover:bg-accent-soft",
  danger: "bg-transparent text-danger border-danger ui-hover:bg-danger-soft",
  "on-accent": "bg-on-accent text-accent border-transparent ui-hover:bg-surface-2",
  /** The second button on a spruce background (e.g. "Call or text" next to the main call to action). */
  "on-accent-outline": "bg-transparent text-on-accent border-on-accent ui-hover:bg-accent-hover",
};

const sizes: Record<ButtonSize, string> = {
  md: "min-h-13 px-6",
  sm: "min-h-12 px-5",
};

type Common = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Stretch to the full width of the container (good for phone CTAs). */
  block?: boolean;
  /** Shows a spinner, keeps the label, and blocks clicks. */
  loading?: boolean;
  icon?: ReactNode;
};

export function buttonClasses({ variant = "primary", size = "md", block }: Common = {}) {
  return cn(base, variants[variant], sizes[size], block && "w-full");
}

function Spinner() {
  return (
    <span
      aria-hidden="true"
      className="size-4 animate-spin rounded-full border-2 border-current border-r-transparent"
    />
  );
}

export function Button({
  variant,
  size,
  block,
  loading,
  icon,
  className,
  children,
  disabled,
  type = "button",
  ...rest
}: Common & ComponentProps<"button">) {
  return (
    <button
      type={type}
      className={cn(buttonClasses({ variant, size, block }), className)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {loading ? <Spinner /> : icon}
      {children}
    </button>
  );
}

export function ButtonLink({
  variant,
  size,
  block,
  icon,
  className,
  children,
  ...rest
}: Omit<Common, "loading"> & ComponentProps<typeof Link>) {
  return (
    <Link className={cn(buttonClasses({ variant, size, block }), className)} {...rest}>
      {icon}
      {children}
    </Link>
  );
}
