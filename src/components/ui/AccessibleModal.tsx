import { useEffect, useRef, type ReactNode } from "react";
import { AnimatePresence, motion, useDragControls, type PanInfo } from "motion/react";
import { useSmoothScroll } from "./SmoothScrollProvider";

const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  "[tabindex]:not([tabindex='-1'])",
].join(",");

interface AccessibleModalProps {
  isOpen: boolean;
  onClose: () => void;
  labelledBy?: string;
  ariaLabel?: string;
  disableClose?: boolean;
  variant?: "sheet" | "center";
  maxWidthClass?: string;
  zIndexClass?: string;
  children: ReactNode;
}

const AccessibleModal = ({
  isOpen,
  onClose,
  labelledBy,
  ariaLabel,
  disableClose = false,
  variant = "sheet",
  maxWidthClass = "max-w-xl",
  zIndexClass = "z-60",
  children,
}: AccessibleModalProps) => {
  const { pauseScroll, resumeScroll } = useSmoothScroll();
  const dragControls = useDragControls();
  const containerRef = useRef<HTMLElement>(null);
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
      const container = containerRef.current;
      if (!container) return;
      const firstFocusable =
        container.querySelector<HTMLElement>(FOCUSABLE_SELECTOR);
      if (firstFocusable) {
        firstFocusable.focus();
      } else {
        container.focus();
      }
    }, 30);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (!disableClose) {
          event.preventDefault();
          onClose();
        }
        return;
      }

      if (event.key !== "Tab") return;
      const container = containerRef.current;
      if (!container) return;

      const focusable = Array.from(
        container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
      ).filter((el) => el.offsetParent !== null);

      if (focusable.length === 0) {
        event.preventDefault();
        container.focus();
        return;
      }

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
  }, [disableClose, isOpen, onClose, pauseScroll, resumeScroll]);

  const isSheet = variant === "sheet";

  const handleDragEnd = (
    _event: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo,
  ) => {
    if (disableClose) return;
    if (info.offset.y > 110 || info.velocity.y > 520) {
      onClose();
    }
  };

  return (
    <AnimatePresence>
      {isOpen ? (
        <motion.div
          key="accessible-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className={`fixed inset-0 ${zIndexClass} flex justify-center bg-slate-950/65 backdrop-blur-xs ${
            isSheet ? "items-end p-0" : "items-center p-4"
          }`}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !disableClose) {
              onClose();
            }
          }}
        >
          <motion.section
            ref={containerRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={labelledBy}
            aria-label={!labelledBy ? ariaLabel : undefined}
            tabIndex={-1}
            data-lenis-prevent
            drag={isSheet && !disableClose ? "y" : false}
            dragControls={dragControls}
            dragListener={false}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0.04, bottom: 0.45 }}
            onDragEnd={handleDragEnd}
            initial={
              isSheet
                ? { opacity: 0.6, y: "100%" }
                : { opacity: 0, y: 18, scale: 0.96 }
            }
            animate={
              isSheet
                ? { opacity: 1, y: 0 }
                : { opacity: 1, y: 0, scale: 1 }
            }
            exit={
              isSheet
                ? { opacity: 0.6, y: "100%" }
                : { opacity: 0, y: 14, scale: 0.96 }
            }
            transition={{
              type: "spring",
              stiffness: isSheet ? 380 : 420,
              damping: isSheet ? 34 : 30,
              mass: 0.9,
            }}
            className={`relative w-full ${maxWidthClass} max-h-[92dvh] overflow-hidden border border-slate-200 bg-white shadow-2xl outline-none dark:border-slate-700 dark:bg-slate-900 ${
              isSheet ? "rounded-t-3xl border-b-0" : "rounded-2xl"
            }`}
          >
            {isSheet && !disableClose ? (
              <div
                aria-hidden="true"
                onPointerDown={(event) => dragControls.start(event)}
                className="absolute left-1/2 top-0 z-20 h-7 w-32 -translate-x-1/2 cursor-grab touch-none active:cursor-grabbing"
              />
            ) : null}
            {children}
          </motion.section>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
};

export default AccessibleModal;
