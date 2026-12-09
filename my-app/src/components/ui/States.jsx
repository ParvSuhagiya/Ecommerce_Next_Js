import Button from "./Button";
import Icon from "./Icons";

// Spinner shown while data is loading.
export function Loading({ text = "Loading..." }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-24 text-sm text-zinc-500">
      <span className="h-7 w-7 animate-spin rounded-full border-2 border-brand-600 border-t-transparent" />
      {text}
    </div>
  );
}

// Error box with an optional "Try again" button.
export function ErrorMessage({ message, onRetry }) {
  return (
    <div className="mx-auto max-w-md rounded-xl border border-red-100 bg-red-50 p-6 text-center">
      <p className="text-sm font-medium text-red-700">{message || "Something went wrong"}</p>
      {onRetry && (
        <Button variant="secondary" size="sm" className="mt-4" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  );
}

// Friendly "nothing here" message.
export function EmptyState({ icon = "box", title, text, action }) {
  return (
    <div className="flex flex-col items-center rounded-xl border border-dashed border-zinc-300 bg-white px-6 py-16 text-center">
      <div className="mb-4 rounded-full bg-zinc-100 p-3 text-zinc-500">
        <Icon name={icon} className="h-6 w-6" />
      </div>
      <h3 className="font-semibold">{title}</h3>
      {text && <p className="mt-1 max-w-sm text-sm text-zinc-500">{text}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

// Title row at the top of a page.
export function PageHeader({ title, text, action }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        {text && <p className="mt-1 text-sm text-zinc-500">{text}</p>}
      </div>
      {action}
    </div>
  );
}

// Small number card used on dashboards.
export function StatCard({ label, value, tone = "default" }) {
  const tones = {
    default: "text-zinc-900",
    warning: "text-amber-600",
    danger: "text-red-600",
    success: "text-emerald-600",
  };
  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-5">
      <p className="text-sm text-zinc-500">{label}</p>
      <p className={`mt-2 text-3xl font-semibold ${tones[tone]}`}>{value}</p>
    </div>
  );
}
