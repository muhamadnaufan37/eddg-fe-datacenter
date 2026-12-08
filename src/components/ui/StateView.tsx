import type { ReactNode } from "react";
import { FiAlertCircle, FiInbox, FiRefreshCw } from "react-icons/fi";

export const LoadingState = ({
  message = "Memuat data...",
}: {
  message?: string;
}) => (
  <div
    role="status"
    aria-live="polite"
    className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center dark:border-slate-700 dark:bg-slate-900"
  >
    <FiRefreshCw
      aria-hidden="true"
      className="h-7 w-7 animate-spin text-blue-700 dark:text-blue-300"
    />
    <p className="mt-3 text-sm font-semibold text-slate-700 dark:text-slate-200">
      {message}
    </p>
  </div>
);

export const EmptyState = ({
  title,
  description,
  icon,
  action,
}: {
  title: string;
  description: string;
  icon?: ReactNode;
  action?: ReactNode;
}) => (
  <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center dark:border-slate-700 dark:bg-slate-900">
    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
      {icon ?? <FiInbox aria-hidden="true" className="h-6 w-6" />}
    </div>
    <h3 className="mt-4 text-base font-bold text-slate-900 dark:text-white">
      {title}
    </h3>
    <p className="mt-1.5 max-w-md text-sm leading-relaxed text-slate-600 dark:text-slate-300">
      {description}
    </p>
    {action ? <div className="mt-5">{action}</div> : null}
  </div>
);

export const ErrorState = ({
  title = "Gagal memuat data",
  description,
  onRetry,
  retryLabel = "Coba lagi",
}: {
  title?: string;
  description: string;
  onRetry?: () => void;
  retryLabel?: string;
}) => (
  <div
    role="alert"
    className="flex flex-col items-center justify-center rounded-2xl border border-rose-200 bg-rose-50 px-6 py-10 text-center dark:border-rose-900/60 dark:bg-rose-950/30"
  >
    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-rose-100 text-rose-700 dark:bg-rose-900/50 dark:text-rose-300">
      <FiAlertCircle aria-hidden="true" className="h-6 w-6" />
    </div>
    <h3 className="mt-3 text-base font-bold text-rose-900 dark:text-rose-100">
      {title}
    </h3>
    <p className="mt-1.5 max-w-md text-sm leading-relaxed text-rose-800 dark:text-rose-200">
      {description}
    </p>
    {onRetry ? (
      <button
        type="button"
        onClick={onRetry}
        className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-xl bg-rose-700 px-4 text-sm font-bold text-white transition hover:bg-rose-800"
      >
        <FiRefreshCw aria-hidden="true" className="h-4 w-4" />
        {retryLabel}
      </button>
    ) : null}
  </div>
);
