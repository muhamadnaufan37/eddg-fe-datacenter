import { FiAlertTriangle } from "react-icons/fi";
import AccessibleModal from "./AccessibleModal";

interface ConfirmDialogProps {
  isOpen: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

const ConfirmDialog = ({
  isOpen,
  title,
  description,
  confirmLabel = "Ya, lanjutkan",
  cancelLabel = "Batal",
  onConfirm,
  onCancel,
}: ConfirmDialogProps) => (
  <AccessibleModal
    isOpen={isOpen}
    onClose={onCancel}
    labelledBy="confirm-dialog-title"
    variant="sheet"
    maxWidthClass="max-w-md"
    zIndexClass="z-70"
  >
    <div className="flex justify-center pt-3">
      <span className="h-1.5 w-12 rounded-full bg-slate-300 dark:bg-slate-600" />
    </div>
    <div className="p-6">
      <div className="flex items-start gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300">
          <FiAlertTriangle aria-hidden="true" className="h-5 w-5" />
        </span>
        <div>
          <h2
            id="confirm-dialog-title"
            className="text-base font-bold text-slate-900 dark:text-white"
          >
            {title}
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {description}
          </p>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex min-h-11 items-center justify-center rounded-xl border border-slate-300 px-4 text-sm font-bold text-slate-700 transition hover:bg-slate-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          {cancelLabel}
        </button>
        <button
          type="button"
          onClick={onConfirm}
          className="inline-flex min-h-11 items-center justify-center rounded-xl bg-rose-700 px-4 text-sm font-bold text-white transition hover:bg-rose-800"
        >
          {confirmLabel}
        </button>
      </div>
    </div>
  </AccessibleModal>
);

export default ConfirmDialog;
