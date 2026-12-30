import { useId, type ChangeEvent, type InputHTMLAttributes, type ReactNode, type TextareaHTMLAttributes } from "react";
import { DatePicker } from "@/components/ui/date-picker";
import { cn } from "@/lib/cn";

type Shared = {
  label: string;
  hint?: string;
  error?: string;
  className?: string;
};

const controlClass =
  "w-full rounded-[12px] border border-line bg-elevated px-3 text-[15px] text-ink outline-none transition-colors duration-200 placeholder:text-placeholder focus-visible:border-primary";

export function Field({
  label,
  hint,
  error,
  className,
  id,
  ...props
}: Shared & InputHTMLAttributes<HTMLInputElement>) {
  const generated = useId();
  const fieldId = id ?? generated;
  if (props.type === "date") {
    return (
      <FieldFrame id={fieldId} label={label} hint={hint} error={error} required={props.required} className={className}>
        <DatePicker
          id={fieldId}
          name={props.name}
          value={typeof props.value === "string" ? props.value : ""}
          required={props.required}
          disabled={props.disabled}
          min={typeof props.min === "string" ? props.min : undefined}
          max={typeof props.max === "string" ? props.max : undefined}
          aria-describedby={describedBy(fieldId, hint, error)}
          onChange={(next) => {
            props.onChange?.({
              target: { value: next },
              currentTarget: { value: next },
            } as ChangeEvent<HTMLInputElement>);
          }}
        />
      </FieldFrame>
    );
  }

  return (
    <FieldFrame id={fieldId} label={label} hint={hint} error={error} required={props.required} className={className}>
      <input
        id={fieldId}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(fieldId, hint, error)}
        className={cn(controlClass, "h-11")}
        {...props}
      />
    </FieldFrame>
  );
}

export function TextArea({
  label,
  hint,
  error,
  className,
  id,
  rows = 6,
  ...props
}: Shared & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const generated = useId();
  const fieldId = id ?? generated;
  return (
    <FieldFrame id={fieldId} label={label} hint={hint} error={error} required={props.required} className={className}>
      <textarea
        id={fieldId}
        rows={rows}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(fieldId, hint, error)}
        className={cn(controlClass, "min-h-32 py-2.5 leading-6")}
        {...props}
      />
    </FieldFrame>
  );
}

function FieldFrame({
  id,
  label,
  hint,
  error,
  required,
  className,
  children,
}: Shared & { id: string; required?: boolean; children: ReactNode }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-ink">
        {label}
        {required ? (
          <>
            <span className="text-danger" aria-hidden="true">
              {" "}
              *
            </span>
            <span className="sr-only"> required</span>
          </>
        ) : null}
      </label>
      {children}
      {hint ? (
        <p id={`${id}-hint`} className="mt-1.5 text-sm leading-5 text-secondary">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={`${id}-error`} role="alert" className="mt-1.5 text-sm leading-5 text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}

function describedBy(id: string, hint?: string, error?: string): string | undefined {
  const ids = [hint ? `${id}-hint` : "", error ? `${id}-error` : ""].filter(Boolean);
  return ids.length ? ids.join(" ") : undefined;
}
