/* eslint-disable react-refresh/only-export-components */
import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from "react";
import { FiArrowUpRight, FiHeart, FiX } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import AccessibleModal from "../components/ui/AccessibleModal";
import { FEATURE_FLAGS } from "../config/features";

interface CompletionDetails {
  title: string;
  message: string;
}

interface ZiswafCompletionContextValue {
  showZiswafCompletion: (title: string, message: string) => void;
}

const ZiswafCompletionContext =
  createContext<ZiswafCompletionContextValue | null>(null);

export const ZiswafCompletionProvider = ({
  children,
}: {
  children: ReactNode;
}) => {
  const navigate = useNavigate();
  const [completion, setCompletion] = useState<CompletionDetails | null>(null);

  const showZiswafCompletion = useCallback(
    (title: string, message: string) => {
      if (!FEATURE_FLAGS.ziswafEnabled) return;
      setCompletion({ title, message });
    },
    [],
  );

  const closeModal = useCallback(() => setCompletion(null), []);

  const openZiswaf = useCallback(() => {
    setCompletion(null);
    navigate("/digital-data/ziswaf");
  }, [navigate]);

  return (
    <ZiswafCompletionContext.Provider value={{ showZiswafCompletion }}>
      {children}

      <AccessibleModal
        isOpen={FEATURE_FLAGS.ziswafEnabled && Boolean(completion)}
        onClose={closeModal}
        labelledBy="ziswaf-completion-title"
        variant="sheet"
        maxWidthClass="max-w-md"
        zIndexClass="z-80"
      >
        {completion ? (
          <div className="relative">
            <div className="h-1.5 bg-emerald-700 dark:bg-emerald-500" />
            <div className="flex justify-center pt-3">
              <span className="h-1.5 w-12 rounded-full bg-slate-300 dark:bg-slate-600" />
            </div>
            <button
              type="button"
              onClick={closeModal}
              className="absolute right-4 top-5 flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 transition hover:border-emerald-600 hover:text-emerald-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
              aria-label="Tutup notifikasi ZISWAF"
            >
              <FiX aria-hidden="true" className="h-4 w-4" />
            </button>

            <div className="p-6 pt-5 sm:p-7">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-700 text-white">
                <FiHeart aria-hidden="true" className="h-6 w-6" />
              </div>

              <div className="mt-4 text-center">
                <p className="text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
                  ZISWAF Digital
                </p>
                <h2
                  id="ziswaf-completion-title"
                  className="mt-1.5 text-xl font-extrabold text-slate-900 dark:text-white"
                >
                  {completion.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {completion.message}
                </p>
              </div>

              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={closeModal}
                  className="inline-flex min-h-11 items-center justify-center rounded-xl border border-slate-300 px-4 text-sm font-bold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  Nanti saja
                </button>
                <button
                  type="button"
                  onClick={openZiswaf}
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 text-sm font-bold text-white transition hover:bg-emerald-800"
                >
                  Buka ZISWAF
                  <FiArrowUpRight aria-hidden="true" className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        ) : null}
      </AccessibleModal>
    </ZiswafCompletionContext.Provider>
  );
};

export const useZiswafCompletion = () => {
  const context = useContext(ZiswafCompletionContext);
  if (!context) {
    throw new Error(
      "useZiswafCompletion must be used within ZiswafCompletionProvider",
    );
  }
  return context;
};
