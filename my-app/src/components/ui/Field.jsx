import { useId } from "react";

const inputClasses =
  "w-full rounded-lg border bg-white px-3 py-2.5 text-sm outline-none transition-colors " +
  "placeholder:text-zinc-400 focus:border-brand-600 focus:ring-2 focus:ring-brand-100 disabled:bg-zinc-50";

// A labelled form field with an error message underneath.
//   <Field label="Email" type="email" value={email} onChange={...} error="Required" />
//   <Field as="textarea" label="Description" ... />
//   <Field as="select" label="Sort"> <option>...</option> </Field>
export default function Field({ label, error, hint, as = "input", className = "", children, ...props }) {
  const id = useId();
  const Tag = as;

  return (
    <div className={className}>
      {label && (
        <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-zinc-700">
          {label}
        </label>
      )}
      <Tag
        id={id}
        aria-invalid={error ? "true" : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`${inputClasses} ${error ? "border-red-400" : "border-zinc-200"}`}
        {...props}
      >
        {children}
      </Tag>
      {hint && !error && <p className="mt-1 text-xs text-zinc-500">{hint}</p>}
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-1 text-xs text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
