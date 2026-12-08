import { useState } from "react";
import { FiCheck, FiCopy } from "react-icons/fi";

interface CopyButtonProps {
  value: string;
  label?: string;
  copiedLabel?: string;
  className?: string;
  onCopied?: () => void;
  onError?: () => void;
}

const CopyButton = ({
  value,
  label = "Salin",
  copiedLabel = "Disalin",
  className = "",
  onCopied,
  onError,
}: CopyButtonProps) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      onCopied?.();
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      onError?.();
    }
  };

  return (
    <button
      type="button"
      onClick={() => void handleCopy()}
      aria-label={copied ? copiedLabel : label}
      className={
        className ||
        "inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 text-xs font-bold text-slate-800 transition hover:border-blue-700 hover:text-blue-700 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:hover:border-blue-400 dark:hover:text-blue-300"
      }
    >
      {copied ? (
        <>
          <FiCheck aria-hidden="true" className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
          <span>{copiedLabel}</span>
        </>
      ) : (
        <>
          <FiCopy aria-hidden="true" className="h-4 w-4" />
          <span>{label}</span>
        </>
      )}
    </button>
  );
};

export default CopyButton;
