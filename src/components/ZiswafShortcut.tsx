import { motion } from "motion/react";
import { FiArrowUpRight, FiHeart } from "react-icons/fi";
import { Link } from "react-router-dom";
import { FEATURE_FLAGS } from "../config/features";

const ZiswafShortcut = () => {
  if (!FEATURE_FLAGS.ziswafEnabled) return null;

  return (
    <motion.div
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.99 }}
      transition={{ type: "spring", stiffness: 420, damping: 28 }}
    >
      <Link
        to="/digital-data/ziswaf"
        className="group flex flex-col gap-3 overflow-hidden rounded-3xl border border-emerald-300 bg-emerald-50/70 p-4 shadow-xs transition-colors hover:border-emerald-700 hover:bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-950/35 dark:hover:border-emerald-400 sm:flex-row sm:items-center sm:justify-between sm:p-5"
      >
        <span className="flex items-start gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-700 text-white shadow-xs transition-transform duration-200 group-hover:scale-105">
            <FiHeart aria-hidden="true" className="h-5 w-5" />
          </span>
          <span>
            <span className="block text-sm font-extrabold text-slate-950 dark:text-slate-100">
              ZISWAF Digital
            </span>
            <span className="mt-0.5 block text-xs leading-relaxed text-slate-700 dark:text-slate-300">
              Salurkan Zakat, Infaq, Sodakoh, dan Wakaf secara online via
              Midtrans
            </span>
          </span>
        </span>
        <span className="inline-flex min-h-11 items-center gap-1.5 self-end rounded-xl bg-emerald-700 px-3.5 py-2 text-xs font-bold text-white transition group-hover:bg-emerald-800 sm:self-auto">
          Buka layanan
          <FiArrowUpRight
            aria-hidden="true"
            className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
          />
        </span>
      </Link>
    </motion.div>
  );
};

export default ZiswafShortcut;
