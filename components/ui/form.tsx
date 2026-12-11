import { useId, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";

/* ---------- Shared control styling ---------- */

const control =
  "block w-full rounded-control border-[1.5px] border-line-strong bg-surface px-4 text-body text-text " +
  "placeholder:text-muted transition-[border-color,box-shadow] duration-fast ease-out " +
  "ui-hover:border-text focus-visible:border-accent focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-focus/35 " +
  "data-[force=focus]:border-accent data-[force=focus]:outline-none data-[force=focus]:ring-4 data-[force=focus]:ring-focus/35 " +
  "aria-invalid:border-danger aria-invalid:ring-danger/25 " +
  "disabled:cursor-not-allowed disabled:bg-surface-2 disabled:text-muted read-only:bg-surface-2";

export function Input({ className, ...rest }: ComponentProps<"input">) {
  return <input className={cn(control, "min-h-13", className)} {...rest} />;
}

export function Textarea({ className, rows = 4, ...rest }: ComponentProps<"textarea">) {
  return <textarea rows={rows} className={cn(control, "min-h-28 py-3 leading-normal", className)} {...rest} />;
}

export function Select({ className, children, ...rest }: ComponentProps<"select">) {
  return (
    <span className="relative block">
      <select className={cn(control, "min-h-13 cursor-pointer appearance-none pr-12", className)} {...rest}>
        {children}
      </select>
      <svg
        aria-hidden="true"
        viewBox="0 0 20 20"
        className="pointer-events-none absolute top-1/2 right-4 size-5 -translate-y-1/2 text-muted"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      >
        <path d="M5 7.5l5 5 5-5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  );
}

/** A real checkbox (keyboard, forms and screen readers all work) with a Harbour look. Never pre-ticked for consent. */
export function Checkbox({ className, ...rest }: Omit<ComponentProps<"input">, "type">) {
  return (
    <span className="relative inline-grid size-6 shrink-0 place-items-center">
      <input
        type="checkbox"
        className={cn(
          "peer size-6 cursor-pointer appearance-none rounded-sm border-[1.5px] border-line-strong bg-surface",
          "transition-[background-color,border-color] duration-fast ease-out",
          "ui-hover:border-text checked:border-accent checked:bg-accent",
          "aria-invalid:border-danger disabled:cursor-not-allowed disabled:bg-surface-2 disabled:opacity-60",
          className,
        )}
        {...rest}
      />
      <svg
        aria-hidden="true"
        viewBox="0 0 20 20"
        className="pointer-events-none absolute size-4 text-on-accent opacity-0 transition-opacity duration-fast peer-checked:opacity-100"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
      >
        <path d="M4 10.5l4 4 8-9" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  );
}

/* ---------- Field: label, hint and error wired to the control ---------- */

export type ControlProps = {
  id: string;
  "aria-describedby"?: string;
  "aria-invalid"?: true;
  required?: boolean;
};

type FieldProps = {
  label: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  required?: boolean;
  /** Shows "(optional)" after the label. Prefer marking the few optional fields over starring required ones. */
  optional?: boolean;
  className?: string;
  children: (props: ControlProps) => ReactNode;
  id?: string;
};

export function Field({ label, hint, error, required, optional, className, children, id }: FieldProps) {
  const auto = useId();
  const controlId = id ?? `f${auto}`;
  const hintId = hint ? `${controlId}-hint` : undefined;
  const errorId = error ? `${controlId}-error` : undefined;
  const describedBy = [errorId, hintId].filter(Boolean).join(" ") || undefined;

  return (
    <div className={cn("grid gap-2", className)}>
      <label htmlFor={controlId} className="text-small font-semibold text-text">
        {label}
        {optional ? <span className="font-normal text-muted"> (optional)</span> : null}
      </label>
      {hint ? (
        <p id={hintId} className="-mt-1 text-small text-muted">
          {hint}
        </p>
      ) : null}
      {children({
        id: controlId,
        "aria-describedby": describedBy,
        "aria-invalid": error ? true : undefined,
        required,
      })}
      {error ? <FieldError id={errorId!}>{error}</FieldError> : null}
    </div>
  );
}

export function FieldError({ id, children }: { id: string; children: ReactNode }) {
  return (
    <p id={id} className="flex items-start gap-2 text-small font-semibold text-danger">
      <svg aria-hidden="true" viewBox="0 0 20 20" className="mt-0.5 size-5 shrink-0" fill="currentColor">
        <path d="M10 1.8a8.2 8.2 0 1 0 0 16.4 8.2 8.2 0 0 0 0-16.4Zm-.9 4.4h1.8v5.4H9.1V6.2Zm.9 8.6a1.1 1.1 0 1 1 0-2.2 1.1 1.1 0 0 1 0 2.2Z" />
      </svg>
      <span>
        <span className="sr-only">Error:</span> {children}
      </span>
    </p>
  );
}

/* ---------- Ready-made fields ---------- */

type FieldBits = Omit<FieldProps, "children">;

export function TextField({ label, hint, error, required, optional, className, id, ...input }: FieldBits & ComponentProps<"input">) {
  return (
    <Field {...{ label, hint, error, required, optional, className, id }}>
      {(p) => <Input {...input} {...p} />}
    </Field>
  );
}

export function TextareaField({ label, hint, error, required, optional, className, id, ...input }: FieldBits & ComponentProps<"textarea">) {
  return (
    <Field {...{ label, hint, error, required, optional, className, id }}>
      {(p) => <Textarea {...input} {...p} />}
    </Field>
  );
}

export function SelectField({ label, hint, error, required, optional, className, id, children, ...input }: FieldBits & ComponentProps<"select">) {
  return (
    <Field {...{ label, hint, error, required, optional, className, id }}>
      {(p) => (
        <Select {...input} {...p}>
          {children}
        </Select>
      )}
    </Field>
  );
}

/** Checkbox with its label to the right; the whole row is the tap target (48px tall). */
export function CheckboxField({
  label,
  hint,
  error,
  className,
  id,
  ...input
}: Omit<FieldBits, "optional" | "required"> & Omit<ComponentProps<"input">, "type">) {
  const auto = useId();
  const controlId = id ?? `c${auto}`;
  const hintId = hint ? `${controlId}-hint` : undefined;
  const errorId = error ? `${controlId}-error` : undefined;
  return (
    <div className={cn("grid gap-1", className)}>
      <div className="flex min-h-12 items-start gap-3 py-3">
        <Checkbox
          id={controlId}
          aria-describedby={[errorId, hintId].filter(Boolean).join(" ") || undefined}
          aria-invalid={error ? true : undefined}
          {...input}
        />
        <div className="grid gap-1">
          <label htmlFor={controlId} className="cursor-pointer text-small leading-snug text-text">
            {label}
          </label>
          {hint ? (
            <p id={hintId} className="text-meta text-muted">
              {hint}
            </p>
          ) : null}
        </div>
      </div>
      {error ? <FieldError id={errorId!}>{error}</FieldError> : null}
    </div>
  );
}
