import type { ReactNode } from "react";
import { motion } from "motion/react";
import { FiArrowLeft, FiChevronRight } from "react-icons/fi";
import { Link } from "react-router-dom";
import ZiswafShortcut from "../ZiswafShortcut";
import Breadcrumb from "./Breadcrumb";

export interface ModuleMenuItem {
  code: string;
  title: string;
  description: string;
  icon: ReactNode;
  path: string;
  ctaLabel?: string;
}

interface ModuleMenuLayoutProps {
  breadcrumbLabel: string;
  title: string;
  description: string;
  items: ModuleMenuItem[];
}

const ModuleMenuLayout = ({
  breadcrumbLabel,
  title,
  description,
  items,
}: ModuleMenuLayoutProps) => (
  <div className="w-full space-y-6">
    <Breadcrumb
      items={[{ label: "Beranda", to: "/" }, { label: breadcrumbLabel }]}
    />

    <ZiswafShortcut />

    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.32, ease: "easeOut" }}
      className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:p-6"
    >
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-950 dark:text-white sm:text-3xl">
            {title}
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {description}
          </p>
        </div>

        <motion.div whileHover={{ x: -2 }} whileTap={{ scale: 0.97 }}>
          <Link
            to="/"
            className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 text-xs font-bold text-slate-800 transition hover:border-blue-700 hover:bg-blue-50 hover:text-blue-700 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:hover:border-blue-400 dark:hover:text-blue-300"
          >
            <FiArrowLeft aria-hidden="true" className="h-4 w-4" />
            Kembali ke Beranda
          </Link>
        </motion.div>
      </div>
    </motion.section>

    <div className="grid gap-4 md:grid-cols-2">
      {items.map((item, idx) => (
        <motion.div
          key={item.path}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          whileHover={{ y: -3 }}
          whileTap={{ scale: 0.985 }}
          transition={{
            type: "spring",
            stiffness: 380,
            damping: 28,
            delay: Math.min(idx * 0.05, 0.2),
          }}
          className="h-full"
        >
          <Link
            to={item.path}
            className="group flex h-full flex-col justify-between rounded-3xl border border-slate-200 bg-white p-6 shadow-xs transition-colors hover:border-blue-700 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-400"
          >
            <div>
              <div className="flex items-center justify-between gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-700 text-white transition-transform duration-200 group-hover:scale-105 dark:bg-blue-400 dark:text-slate-950">
                  {item.icon}
                </div>
                <span className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono text-[11px] font-bold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                  {item.code}
                </span>
              </div>

              <h2 className="mt-4 text-lg font-extrabold text-slate-950 transition-colors group-hover:text-blue-700 dark:text-white dark:group-hover:text-blue-300">
                {item.title}
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {item.description}
              </p>
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-slate-200 pt-4 dark:border-slate-800">
              <span className="text-xs font-bold text-blue-700 dark:text-blue-300">
                {item.ctaLabel ?? "Buka layanan"}
              </span>
              <FiChevronRight
                aria-hidden="true"
                className="h-4 w-4 text-blue-700 transition-transform duration-200 group-hover:translate-x-1 dark:text-blue-300"
              />
            </div>
          </Link>
        </motion.div>
      ))}
    </div>
  </div>
);

export default ModuleMenuLayout;
