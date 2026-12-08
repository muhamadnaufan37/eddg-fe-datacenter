import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { motion } from "motion/react";
import {
  FiArrowRight,
  FiCheckSquare,
  FiChevronRight,
  FiCommand,
  FiGrid,
  FiHeart,
  FiList,
  FiMap,
  FiMessageCircle,
  FiSearch,
  FiSmartphone,
  FiTruck,
  FiX,
} from "react-icons/fi";
import { BiUser, BiWater } from "react-icons/bi";
import { EmptyState } from "../components/ui/StateView";
import {
  SIPANDA_SERVICES,
  type ServiceIconKey,
} from "../config/services";
import { FEATURE_FLAGS } from "../config/features";
import { usePageTitle } from "../hooks/usePageTitle";

const allCategories = [
  "Semua Layanan",
  "Layanan Utama",
  "Layanan Khusus",
  "Data Referensi",
  "Layanan Sosial",
  "Utilitas",
] as const;

const categories = allCategories.filter(
  (cat) =>
    cat === "Semua Layanan" ||
    SIPANDA_SERVICES.some((srv) => srv.category === cat),
);

const renderIcon = (iconKey: ServiceIconKey, className = "h-5 w-5") => {
  switch (iconKey) {
    case "sensus":
      return <BiUser aria-hidden="true" className={className} />;
    case "cai":
      return <BiWater aria-hidden="true" className={className} />;
    case "presensi":
      return <FiCheckSquare aria-hidden="true" className={className} />;
    case "pengaduan":
      return <FiMessageCircle aria-hidden="true" className={className} />;
    case "wilayah":
      return <FiMap aria-hidden="true" className={className} />;
    case "ziswaf":
      return <FiHeart aria-hidden="true" className={className} />;
    case "sambara":
      return <FiTruck aria-hidden="true" className={className} />;
    case "device-id":
      return <FiSmartphone aria-hidden="true" className={className} />;
  }
};

/**
 * Menghitung span kolom pada grid 6 kolom (lg) agar setiap baris terisi penuh
 * tanpa kartu yatim (orphan) untuk jumlah item berapa pun (1..n).
 */
const getBentoColSpanClass = (index: number, total: number): string => {
  if (total === 1) return "sm:col-span-2 lg:col-span-6";
  if (total === 2 || total === 4) return "lg:col-span-3";

  const remainder = total % 3;
  if (remainder === 0) return "lg:col-span-2";
  if (remainder === 2) {
    return index >= total - 2 ? "lg:col-span-3" : "lg:col-span-2";
  }
  // remainder === 1 (misal 7 item -> 3 + 2 + 2)
  return index >= total - 4 ? "lg:col-span-3" : "lg:col-span-2";
};

const HomePage = () => {
  usePageTitle("Beranda");

  const pageRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const [search, setSearch] = useState("");
  const [debounced, setDebounced] = useState("");
  const [selectedCategory, setSelectedCategory] =
    useState<string>("Semua Layanan");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  useEffect(() => {
    const t = window.setTimeout(() => setDebounced(search.trim()), 160);
    return () => window.clearTimeout(t);
  }, [search]);

  useEffect(() => {
    if (typeof window === "undefined" || !pageRef.current) return;
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        "[data-hero-reveal]",
        { y: 18, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.52,
          stagger: 0.08,
          ease: "power3.out",
          clearProps: "transform,opacity",
        },
      );
    }, pageRef);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTypingField =
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.isContentEditable;

      if (e.key === "/" && !isTypingField) {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (
        e.key === "Escape" &&
        document.activeElement === searchInputRef.current
      ) {
        setSearch("");
        searchInputRef.current?.blur();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const filteredMenus = useMemo(() => {
    const keyword = debounced.toLowerCase();
    return SIPANDA_SERVICES.filter((menu) => {
      const matchCategory =
        selectedCategory === "Semua Layanan" ||
        menu.category === selectedCategory;
      if (!matchCategory) return false;

      if (!keyword) return true;
      return (
        menu.title.toLowerCase().includes(keyword) ||
        menu.description.toLowerCase().includes(keyword) ||
        menu.tags.some((tag) => tag.toLowerCase().includes(keyword)) ||
        menu.category.toLowerCase().includes(keyword)
      );
    });
  }, [debounced, selectedCategory]);

  const openCommandPalette = () => {
    window.dispatchEvent(new Event("sipanda:open-command-palette"));
  };

  const resetFilters = () => {
    setSearch("");
    setSelectedCategory("Semua Layanan");
    searchInputRef.current?.focus();
  };

  return (
    <div ref={pageRef} className="space-y-6 pb-8 sm:space-y-8">
      {/* Section 1: Editorial Hero */}
      <section
        data-hero-reveal
        className="relative overflow-hidden rounded-3xl border border-slate-200/90 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:p-8"
      >
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-bold text-blue-800 dark:border-blue-800 dark:bg-blue-950/60 dark:text-blue-200">
              SIPANDA Data Center
            </p>

            <h1 className="mt-4 text-2xl font-extrabold leading-[1.14] tracking-tight text-slate-950 dark:text-white sm:text-4xl">
              Satu portal untuk layanan data dan kegiatan generus.
            </h1>

            <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
              {FEATURE_FLAGS.ziswafEnabled
                ? "Kelola pencatatan Sensus, peserta CAI, presensi RFID, pelaporan e-ticket, direktori wilayah, hingga penyaluran ZISWAF Digital dalam satu alur yang cepat dan terstruktur."
                : "Kelola pencatatan Sensus, peserta CAI, presensi RFID, pelaporan e-ticket, dan direktori wilayah dalam satu alur yang cepat dan terstruktur."}
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-3">
            <motion.button
              type="button"
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.97 }}
              transition={{ type: "spring", stiffness: 450, damping: 24 }}
              onClick={openCommandPalette}
              className="inline-flex min-h-12 items-center gap-2.5 rounded-2xl bg-blue-700 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-blue-800"
            >
              <FiCommand aria-hidden="true" className="h-4 w-4" />
              <span>Cari Layanan Cepat</span>
              <kbd className="hidden rounded-md bg-white/20 px-1.5 py-0.5 text-[11px] font-bold text-white sm:inline-block">
                Ctrl K
              </kbd>
            </motion.button>

            <motion.div
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.97 }}
              transition={{ type: "spring", stiffness: 450, damping: 24 }}
            >
              {FEATURE_FLAGS.ziswafEnabled ? (
                <Link
                  to="/digital-data/ziswaf"
                  className="inline-flex min-h-12 items-center gap-2 rounded-2xl border border-emerald-700 bg-emerald-50 px-5 py-3 text-sm font-bold text-emerald-900 transition hover:bg-emerald-100 dark:border-emerald-500 dark:bg-emerald-950/50 dark:text-emerald-200 dark:hover:bg-emerald-950/80"
                >
                  <FiHeart aria-hidden="true" className="h-4 w-4" />
                  <span>Salurkan ZISWAF</span>
                  <FiArrowRight aria-hidden="true" className="h-4 w-4" />
                </Link>
              ) : (
                <Link
                  to="/digital-data/wilayah"
                  className="inline-flex min-h-12 items-center gap-2 rounded-2xl border border-slate-300 bg-slate-50 px-5 py-3 text-sm font-bold text-slate-900 transition hover:border-blue-700 hover:bg-blue-50 hover:text-blue-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:border-blue-400 dark:hover:text-blue-300"
                >
                  <FiMap aria-hidden="true" className="h-4 w-4" />
                  <span>Direktori Wilayah</span>
                  <FiArrowRight aria-hidden="true" className="h-4 w-4" />
                </Link>
              )}
            </motion.div>
          </div>
        </div>
      </section>

      {/* Section 2: Interactive Service Directory (Zero-Orphan Bento Grid) */}
      <section aria-labelledby="catalog-heading" className="space-y-4 sm:space-y-5">
        <div
          data-hero-reveal
          className="flex flex-col gap-4 rounded-3xl border border-slate-200/90 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:p-6"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2
                id="catalog-heading"
                className="text-lg font-extrabold text-slate-950 dark:text-white sm:text-xl"
              >
                Katalog Layanan ({filteredMenus.length})
              </h2>
              <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300 sm:text-sm">
                Pilih modul layanan atau saring berdasarkan kategori dan kata
                kunci.
              </p>
            </div>

            <div
              role="group"
              aria-label="Mode tampilan katalog"
              className="inline-flex self-start rounded-2xl border border-slate-200 bg-slate-100 p-1 dark:border-slate-700 dark:bg-slate-800 sm:self-auto"
            >
              {(
                [
                  { id: "grid", label: "Grid", icon: FiGrid },
                  { id: "list", label: "Daftar", icon: FiList },
                ] as const
              ).map((option) => {
                const active = viewMode === option.id;
                const Icon = option.icon;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => setViewMode(option.id)}
                    aria-pressed={active}
                    className={`relative isolate inline-flex min-h-11 items-center gap-1.5 rounded-xl px-3.5 text-xs font-bold transition-colors ${
                      active
                        ? "text-white"
                        : "text-slate-700 hover:text-slate-950 dark:text-slate-200 dark:hover:text-white"
                    }`}
                  >
                    {active ? (
                      <motion.span
                        layoutId="home-view-pill"
                        transition={{
                          type: "spring",
                          stiffness: 440,
                          damping: 32,
                        }}
                        className="absolute inset-0 -z-10 rounded-xl bg-blue-700"
                      />
                    ) : null}
                    <Icon aria-hidden="true" className="h-4 w-4" />
                    <span>{option.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="relative w-full">
            <label htmlFor="menu-search-input" className="sr-only">
              Cari layanan SIPANDA
            </label>
            <FiSearch
              aria-hidden="true"
              className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-600 dark:text-slate-300"
            />
            <input
              ref={searchInputRef}
              id="menu-search-input"
              name="menu-search"
              type="text"
              inputMode="search"
              autoComplete="off"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={
                FEATURE_FLAGS.ziswafEnabled
                  ? "Cari layanan (misal: Sensus, CAI, Presensi, Pajak, ZISWAF, Wilayah)..."
                  : "Cari layanan (misal: Sensus, CAI, Presensi, Pengaduan, Pajak, Wilayah)..."
              }
              className="min-h-12 w-full rounded-2xl border border-slate-300 bg-slate-50 py-3 pl-11 pr-14 text-sm font-medium text-slate-900 transition placeholder:text-slate-500 focus:border-blue-700 focus:bg-white dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:placeholder:text-slate-400 dark:focus:border-blue-400"
            />
            <div className="absolute right-2 top-1/2 flex -translate-y-1/2 items-center">
              {search ? (
                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    searchInputRef.current?.focus();
                  }}
                  aria-label="Hapus kata kunci pencarian"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-xl text-slate-600 transition hover:bg-slate-200 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
                >
                  <FiX aria-hidden="true" className="h-4 w-4" />
                </button>
              ) : (
                <kbd className="mr-2 hidden rounded-lg border border-slate-300 bg-white px-2 py-0.5 text-[11px] font-bold text-slate-600 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-300 md:inline-block">
                  /
                </kbd>
              )}
            </div>
          </div>

          <div
            role="group"
            aria-label="Filter kategori layanan"
            className="no-scrollbar flex items-center gap-2 overflow-x-auto sm:flex-wrap sm:overflow-visible"
          >
            {categories.map((cat) => {
              const count =
                cat === "Semua Layanan"
                  ? SIPANDA_SERVICES.length
                  : SIPANDA_SERVICES.filter((m) => m.category === cat).length;
              const isSelected = selectedCategory === cat;

              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  aria-pressed={isSelected}
                  className={`relative isolate inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border px-4 text-xs font-bold transition-colors ${
                    isSelected
                      ? "border-transparent text-white"
                      : "border-slate-300 bg-white text-slate-700 hover:border-blue-700 hover:bg-blue-50 hover:text-blue-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-blue-400"
                  }`}
                >
                  {isSelected ? (
                    <motion.span
                      layoutId="home-category-pill"
                      transition={{
                        type: "spring",
                        stiffness: 430,
                        damping: 32,
                      }}
                      className="absolute inset-0 -z-10 rounded-full bg-blue-700"
                    />
                  ) : null}
                  <span>{cat}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[11px] font-extrabold ${
                      isSelected
                        ? "bg-white/20 text-white"
                        : "bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-200"
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {filteredMenus.length === 0 ? (
          <EmptyState
            title="Layanan tidak ditemukan"
            description={`Tidak ada modul yang cocok dengan "${debounced}" pada kategori ${selectedCategory}.`}
            icon={<FiSearch aria-hidden="true" className="h-6 w-6" />}
            action={
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex min-h-11 items-center justify-center rounded-xl bg-blue-700 px-5 text-sm font-bold text-white transition hover:bg-blue-800"
              >
                Reset Pencarian & Filter
              </button>
            }
          />
        ) : viewMode === "grid" ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
            {filteredMenus.map((menu, index) => {
              const isEmerald = menu.accent === "emerald";
              const colSpanClass = getBentoColSpanClass(
                index,
                filteredMenus.length,
              );

              return (
                <motion.div
                  key={menu.id}
                  layout="position"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  whileHover={{ y: -4 }}
                  whileTap={{ scale: 0.985 }}
                  transition={{ type: "spring", stiffness: 380, damping: 28 }}
                  className={`h-full ${colSpanClass}`}
                >
                  <Link
                    to={menu.path}
                    className={`group flex h-full flex-col justify-between rounded-3xl border bg-white p-5 shadow-xs transition-colors dark:bg-slate-900 sm:p-6 ${
                      isEmerald
                        ? "border-emerald-300 hover:border-emerald-700 hover:shadow-md dark:border-emerald-800 dark:hover:border-emerald-400"
                        : "border-slate-200/90 hover:border-blue-700 hover:shadow-md dark:border-slate-800 dark:hover:border-blue-400"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-3">
                        <div
                          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl transition-transform duration-200 group-hover:scale-105 ${
                            isEmerald
                              ? "bg-emerald-700 text-white"
                              : "bg-blue-700 text-white"
                          }`}
                        >
                          {renderIcon(menu.id, "h-5 w-5")}
                        </div>
                        <span
                          className={`truncate rounded-full border px-2.5 py-1 text-[11px] font-bold ${
                            isEmerald
                              ? "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200"
                              : "border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                          }`}
                        >
                          {menu.category}
                        </span>
                      </div>

                      <h3
                        className={`mt-4 text-base font-extrabold text-slate-950 transition-colors dark:text-white sm:text-lg ${
                          isEmerald
                            ? "group-hover:text-emerald-800 dark:group-hover:text-emerald-300"
                            : "group-hover:text-blue-700 dark:group-hover:text-blue-300"
                        }`}
                      >
                        {menu.title}
                      </h3>

                      <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                        {menu.description}
                      </p>

                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {menu.tags.map((tag) => (
                          <span
                            key={tag}
                            className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t border-slate-200/80 pt-3.5 dark:border-slate-800">
                      <span
                        className={`text-xs font-bold ${
                          isEmerald
                            ? "text-emerald-800 dark:text-emerald-300"
                            : "text-blue-700 dark:text-blue-300"
                        }`}
                      >
                        Buka layanan
                      </span>
                      <FiChevronRight
                        aria-hidden="true"
                        className={`h-4 w-4 transition-transform duration-200 group-hover:translate-x-1 ${
                          isEmerald
                            ? "text-emerald-800 dark:text-emerald-300"
                            : "text-blue-700 dark:text-blue-300"
                        }`}
                      />
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        ) : (
          <div className="divide-y divide-slate-200 overflow-hidden rounded-3xl border border-slate-200/90 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
            {filteredMenus.map((menu) => {
              const isEmerald = menu.accent === "emerald";
              return (
                <motion.div
                  key={menu.id}
                  layout="position"
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ type: "spring", stiffness: 420, damping: 32 }}
                >
                  <Link
                    to={menu.path}
                    className="group flex min-h-18 items-center justify-between gap-4 p-4 transition hover:bg-slate-50 dark:hover:bg-slate-800/70 sm:px-6"
                  >
                    <div className="flex min-w-0 items-center gap-3.5">
                      <div
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl transition-transform duration-200 group-hover:scale-105 ${
                          isEmerald
                            ? "bg-emerald-700 text-white"
                            : "bg-blue-700 text-white"
                        }`}
                      >
                        {renderIcon(menu.id, "h-5 w-5")}
                      </div>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-sm font-extrabold text-slate-950 group-hover:text-blue-700 dark:text-white dark:group-hover:text-blue-300 sm:text-base">
                            {menu.title}
                          </h3>
                          <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-bold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                            {menu.category}
                          </span>
                        </div>
                        <p className="mt-0.5 truncate text-xs text-slate-600 dark:text-slate-300 sm:text-sm">
                          {menu.description}
                        </p>
                      </div>
                    </div>
                    <FiChevronRight
                      aria-hidden="true"
                      className="h-5 w-5 shrink-0 text-slate-500 transition-transform duration-200 group-hover:translate-x-1 group-hover:text-blue-700 dark:text-slate-300 dark:group-hover:text-blue-300"
                    />
                  </Link>
                </motion.div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};

export default HomePage;
