import { useEffect, useRef, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { FiX } from "react-icons/fi";
import { useSmoothScroll } from "./SmoothScrollProvider";

const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  "[tabindex]:not([tabindex='-1'])",
].join(",");

interface SideDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  side?: "right" | "left";
  children: ReactNode;
}

const SideDrawer = ({
  isOpen,
  onClose,
  title,
  subtitle,
  side = "right",
  children,
}: SideDrawerProps) => {
  const { pauseScroll, resumeScroll } = useSmoothScroll();
  const drawerRef = useRef<HTMLElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    previousFocusRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    pauseScroll();

    const focusTimer = window.setTimeout(() => {
      const first = drawerRef.current?.querySelector<HTMLElement>(
        FOCUSABLE_SELECTOR,
      );
      if (first) first.focus();
      else drawerRef.current?.focus();
    }, 30);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key !== "Tab" || !drawerRef.current) return;
      const focusable = Array.from(
        drawerRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
      ).filter((el) => el.offsetParent !== null);

      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
      resumeScroll();
      previousFocusRef.current?.focus();
    };
  }, [isOpen, onClose, pauseScroll, resumeScroll]);

  const hiddenX = side === "right" ? "100%" : "-100%";

  return (
    <AnimatePresence>
      {isOpen ? (
        <motion.div
          key="side-drawer-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className={`fixed inset-0 z-70 flex bg-slate-950/55 backdrop-blur-xs ${
            side === "right" ? "justify-end" : "justify-start"
          }`}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) onClose();
          }}
        >
          <motion.aside
            ref={drawerRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="side-drawer-title"
            tabIndex={-1}
            initial={{ x: hiddenX }}
            animate={{ x: 0 }}
            exit={{ x: hiddenX }}
            transition={{ type: "spring", stiffness: 360, damping: 34 }}
            className={`flex h-full w-full max-w-sm flex-col bg-white shadow-2xl outline-none dark:bg-slate-900 ${
              side === "right"
                ? "border-l border-slate-200 dark:border-slate-800"
                : "border-r border-slate-200 dark:border-slate-800"
            }`}
          >
            <div className="flex items-start justify-between gap-3 border-b border-slate-200 px-5 py-4 dark:border-slate-800">
              <div>
                <h2
                  id="side-drawer-title"
                  className="text-base font-extrabold text-slate-900 dark:text-white"
                >
                  {title}
                </h2>
                {subtitle ? (
                  <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                    {subtitle}
                  </p>
                ) : null}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup panel menu samping"
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-slate-700 transition hover:border-slate-400 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <FiX aria-hidden="true" className="h-4 w-4" />
              </button>
            </div>

            <div
              data-lenis-prevent
              className="flex-1 overflow-y-auto px-4 py-4"
            >
              {children}
            </div>
          </motion.aside>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
};

export default SideDrawer;
