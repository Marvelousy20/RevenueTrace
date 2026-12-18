import { useId, type ReactNode, type SelectHTMLAttributes } from "react";

type SelectProps = {
  label: string;
  hint?: string;
  error?: string;
  className?: string;
  children: ReactNode;
} & SelectHTMLAttributes<HTMLSelectElement>;

export function Select({ label, hint, error, className, id, children, ...props }: SelectProps) {
  const generated = useId();
  const fieldId = id ?? generated;
  const described = [hint ? `${fieldId}-hint` : "", error ? `${fieldId}-error` : ""].filter(Boolean).join(" ");
  return (
    <div className={className}>
      <label htmlFor={fieldId} className="mb-1.5 block text-sm font-medium text-ink">
        {label}
        {props.required ? (
          <>
            <span className="text-danger" aria-hidden="true">
              {" "}
              *
            </span>
            <span className="sr-only"> required</span>
          </>
        ) : null}
      </label>
      <select
        id={fieldId}
        aria-invalid={error ? true : undefined}
        aria-describedby={described || undefined}
        className="h-11 w-full rounded-xl border border-line bg-surface px-3 text-[15px] text-ink outline-none focus-visible:border-primary"
        {...props}
      >
        {children}
      </select>
      {hint ? (
        <p id={`${fieldId}-hint`} className="mt-1.5 text-sm leading-5 text-secondary">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={`${fieldId}-error`} role="alert" className="mt-1.5 text-sm leading-5 text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}
