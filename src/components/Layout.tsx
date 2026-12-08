import { useCallback, useEffect, useRef, useState } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import { Toast } from "primereact/toast";
import { AnimatePresence, motion } from "motion/react";
import {
  FiCheckSquare,
  FiChevronDown,
  FiGrid,
  FiHeart,
  FiHome,
  FiMap,
  FiMenu,
  FiMessageCircle,
  FiMoon,
  FiSearch,
  FiSmartphone,
  FiSun,
  FiTruck,
} from "react-icons/fi";
import { BiUser, BiWater } from "react-icons/bi";
import { useTheme } from "../contexts/ThemeContext";
import { setToastRef } from "../services/toast";
import { InspectProvider } from "../contexts/InspectContext";
import { useInspectDetect } from "../utils/useInspectDetect";
import { ZiswafCompletionProvider } from "../contexts/ZiswafCompletionContext";
import {
  SIPANDA_SERVICES,
  type ServiceIconKey,
} from "../config/services";
import { FEATURE_FLAGS } from "../config/features";
import OfflineBanner from "./ui/OfflineBanner";
import { SmoothScrollProvider } from "./ui/SmoothScrollProvider";
import AnchoredPopover from "./ui/AnchoredPopover";
import SideDrawer from "./ui/SideDrawer";
import CommandPalette from "./ui/CommandPalette";

const PRIMARY_NAV_ITEMS: Array<{
  id: string;
  label: string;
  path: string;
  exact: boolean;
  accent?: "emerald";
}> = [
  { id: "home", label: "Beranda", path: "/", exact: true },
  { id: "sensus", label: "Sensus", path: "/digital-data/sensus", exact: false },
  { id: "cai", label: "CAI", path: "/digital-data/cai", exact: false },
  {
    id: "pengaduan",
    label: "Pengaduan",
    path: "/digital-data/pengaduan",
    exact: false,
  },
  ...(FEATURE_FLAGS.ziswafEnabled
    ? [
        {
          id: "ziswaf",
          label: "ZISWAF",
          path: "/digital-data/ziswaf",
          exact: false,
          accent: "emerald" as const,
        },
      ]
    : [
        {
          id: "presensi",
          label: "Presensi",
          path: "/digital-data/presensi",
          exact: false,
        },
      ]),
];

const MORE_SERVICE_IDS: ServiceIconKey[] = FEATURE_FLAGS.ziswafEnabled
  ? ["presensi", "wilayah", "sambara", "device-id"]
  : ["wilayah", "sambara", "device-id"];

const renderServiceIcon = (iconKey: ServiceIconKey, className = "h-4 w-4") => {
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

const LayoutShell = () => {
  const { theme, toggleTheme } = useTheme();
  const toastRef = useRef<Toast>(null);
  const location = useLocation();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isPaletteOpen, setIsPaletteOpen] = useState(false);

  useEffect(() => {
    if (toastRef.current) {
      setToastRef(toastRef.current);
    }
  }, []);

  useEffect(() => {
    const handleGlobalKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setIsPaletteOpen((prev) => !prev);
      }
    };

    const handleOpenPaletteEvent = () => {
      setIsPaletteOpen(true);
    };

    window.addEventListener("keydown", handleGlobalKeyDown);
    window.addEventListener(
      "sipanda:open-command-palette",
      handleOpenPaletteEvent,
    );
    return () => {
      window.removeEventListener("keydown", handleGlobalKeyDown);
      window.removeEventListener(
        "sipanda:open-command-palette",
        handleOpenPaletteEvent,
      );
    };
  }, []);

  const closeDrawer = useCallback(() => setIsDrawerOpen(false), []);
  const closePalette = useCallback(() => setIsPaletteOpen(false), []);

  const { isInspectOpen } = useInspectDetect();

  const isRouteActive = (path: string, exact = false) =>
    exact
      ? location.pathname === path
      : location.pathname === path || location.pathname.startsWith(`${path}/`);

  const moreServices = SIPANDA_SERVICES.filter((srv) =>
    MORE_SERVICE_IDS.includes(srv.id),
  );
  const isMoreActive = moreServices.some((srv) => isRouteActive(srv.path));

  const activeMobileTab = isPaletteOpen
    ? "search"
    : isDrawerOpen
      ? "menu"
      : isRouteActive("/", true)
        ? "home"
        : isRouteActive("/digital-data/sensus")
          ? "sensus"
          : FEATURE_FLAGS.ziswafEnabled &&
              isRouteActive("/digital-data/ziswaf")
            ? "ziswaf"
            : !FEATURE_FLAGS.ziswafEnabled &&
                isRouteActive("/digital-data/cai")
              ? "cai"
              : "menu";

  return (
    <div className="flex min-h-screen flex-col bg-[#f4f6f9] text-slate-900 antialiased transition-colors duration-200 dark:bg-[#0b1120] dark:text-slate-100">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-90 focus:rounded-xl focus:bg-blue-700 focus:px-4 focus:py-2.5 focus:text-sm focus:font-bold focus:text-white focus:shadow-lg"
      >
        Lewati ke konten utama
      </a>

      <Toast ref={toastRef} />

      {/* Floating Pill Navbar */}
      <header className="print-hide pointer-events-none fixed inset-x-0 top-3 z-40 px-3 sm:px-6">
        <div className="pointer-events-auto mx-auto flex h-14 max-w-6xl items-center justify-between gap-2 rounded-full border border-slate-200/90 bg-white/92 px-2.5 shadow-lg shadow-slate-900/8 backdrop-blur-md transition-colors duration-200 dark:border-slate-700/80 dark:bg-slate-900/92 dark:shadow-black/30 sm:h-15 sm:px-3">
          <Link
            to="/"
            className="group flex min-w-0 items-center gap-2.5 rounded-full py-1 pl-0.5 pr-2"
          >
            <motion.div
              whileHover={{ scale: 1.06, rotate: -3 }}
              whileTap={{ scale: 0.94 }}
              transition={{ type: "spring", stiffness: 450, damping: 24 }}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-700 p-2 shadow-sm dark:bg-blue-400 sm:h-10 sm:w-10"
            >
              <img
                src="/logo.svg"
                alt="Logo SIPANDA Data Center"
                width={22}
                height={22}
                className="h-5 w-5 object-contain brightness-0 invert dark:invert-0 sm:h-5.5 sm:w-5.5"
              />
            </motion.div>

            <div className="flex min-w-0 flex-col">
              <div className="flex items-center gap-1.5">
                <span className="truncate text-sm font-extrabold leading-tight tracking-tight text-slate-900 dark:text-white sm:text-base">
                  SIPANDA
                </span>
                <span className="hidden whitespace-nowrap rounded-full bg-blue-700 px-2 py-0.5 text-[10px] font-bold leading-none tracking-wide text-white dark:bg-blue-400 dark:text-slate-950 xl:inline-flex">
                  DATA CENTER
                </span>
              </div>
              <span className="truncate text-[10px] font-medium leading-tight text-slate-600 dark:text-slate-300 xl:hidden">
                Data Center
              </span>
              <span className="hidden truncate text-[10px] font-medium text-slate-600 dark:text-slate-300 xl:block">
                Portal Layanan Digital Generus
              </span>
            </div>
          </Link>

          {/* Desktop Center Pill Links + Anchored Popover (lg+ to prevent tablet crowding) */}
          <nav
            aria-label="Navigasi utama"
            className="hidden items-center gap-0.5 lg:flex"
          >
            {PRIMARY_NAV_ITEMS.map((item) => {
              const active = isRouteActive(item.path, item.exact);
              const isEmerald = item.accent === "emerald";

              return (
                <Link
                  key={item.id}
                  to={item.path}
                  aria-current={active ? "page" : undefined}
                  className={`relative isolate inline-flex h-10 items-center gap-1.5 rounded-full px-3 text-xs font-bold transition-colors xl:h-11 xl:px-3.5 ${
                    active
                      ? "text-white"
                      : isEmerald
                        ? "text-emerald-800 hover:bg-emerald-50 dark:text-emerald-300 dark:hover:bg-emerald-950/50"
                        : "text-slate-700 hover:bg-slate-100 hover:text-slate-950 dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-white"
                  }`}
                >
                  {active ? (
                    <motion.span
                      layoutId="desktop-nav-pill"
                      transition={{
                        type: "spring",
                        stiffness: 420,
                        damping: 32,
                      }}
                      className={`absolute inset-0 -z-10 rounded-full ${
                        isEmerald ? "bg-emerald-700" : "bg-blue-700"
                      }`}
                    />
                  ) : null}
                  {isEmerald ? (
                    <FiHeart aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
                  ) : null}
                  <span>{item.label}</span>
                </Link>
              );
            })}

            <AnchoredPopover
              align="right"
              widthClass="w-80"
              trigger={({ isOpen, toggle, ariaControls }) => (
                <button
                  type="button"
                  onClick={toggle}
                  aria-expanded={isOpen}
                  aria-controls={ariaControls}
                  aria-haspopup="menu"
                  className={`relative isolate inline-flex h-10 items-center gap-1 rounded-full px-3 text-xs font-bold transition-colors xl:h-11 xl:px-3.5 ${
                    isMoreActive
                      ? "text-white"
                      : isOpen
                        ? "bg-slate-100 text-slate-950 dark:bg-slate-800 dark:text-white"
                        : "text-slate-700 hover:bg-slate-100 hover:text-slate-950 dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-white"
                  }`}
                >
                  {isMoreActive ? (
                    <motion.span
                      layoutId="desktop-nav-pill"
                      transition={{
                        type: "spring",
                        stiffness: 420,
                        damping: 32,
                      }}
                      className="absolute inset-0 -z-10 rounded-full bg-blue-700"
                    />
                  ) : null}
                  <span>Lainnya</span>
                  <FiChevronDown
                    aria-hidden="true"
                    className={`h-3.5 w-3.5 transition-transform duration-200 ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
              )}
            >
              {(close) => (
                <div className="space-y-1">
                  <p className="px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                    Layanan & Utilitas Lainnya
                  </p>
                  {moreServices.map((srv) => {
                    const active = isRouteActive(srv.path);
                    return (
                      <Link
                        key={srv.id}
                        to={srv.path}
                        role="menuitem"
                        onClick={close}
                        className={`flex min-h-12 items-center gap-3 rounded-xl px-2.5 py-2 transition ${
                          active
                            ? "bg-blue-700 text-white"
                            : "text-slate-800 hover:bg-slate-100 dark:text-slate-100 dark:hover:bg-slate-800"
                        }`}
                      >
                        <span
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                            active
                              ? "bg-white/20 text-white"
                              : "bg-slate-100 text-blue-700 dark:bg-slate-800 dark:text-blue-300"
                          }`}
                        >
                          {renderServiceIcon(srv.id)}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-xs font-bold">
                            {srv.title}
                          </p>
                          <p
                            className={`truncate text-[11px] ${
                              active
                                ? "text-white/85"
                                : "text-slate-600 dark:text-slate-300"
                            }`}
                          >
                            {srv.category} · {srv.tags.slice(0, 2).join(", ")}
                          </p>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}
            </AnchoredPopover>
          </nav>

          {/* Right Controls: Command Palette, Theme Toggle, Side Drawer */}
          <div className="flex shrink-0 items-center gap-1.5">
            <motion.button
              type="button"
              whileTap={{ scale: 0.95 }}
              onClick={() => setIsPaletteOpen(true)}
              aria-label="Buka pencarian cepat (Ctrl+K)"
              title="Pencarian cepat (Ctrl+K)"
              className="hidden h-11 items-center justify-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3.5 text-slate-800 transition hover:border-blue-700 hover:bg-blue-50 hover:text-blue-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:border-blue-400 dark:hover:text-blue-300 sm:inline-flex"
            >
              <FiSearch aria-hidden="true" className="h-4 w-4 shrink-0" />
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                Cari...
              </span>
              <kbd className="hidden rounded-md border border-slate-300 bg-white px-1.5 py-0.5 text-[10px] font-bold text-slate-600 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-300 xl:inline-block">
                Ctrl K
              </kbd>
            </motion.button>

            <motion.button
              type="button"
              whileTap={{ scale: 0.92 }}
              onClick={toggleTheme}
              aria-label={
                theme === "light"
                  ? "Beralih ke mode gelap"
                  : "Beralih ke mode terang"
              }
              title={
                theme === "light"
                  ? "Beralih ke mode gelap"
                  : "Beralih ke mode terang"
              }
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-800 transition hover:border-blue-700 hover:bg-blue-50 hover:text-blue-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:border-blue-400 dark:hover:text-blue-300"
            >
              <AnimatePresence mode="wait" initial={false}>
                {theme === "light" ? (
                  <motion.span
                    key="moon"
                    initial={{ rotate: -60, opacity: 0, scale: 0.7 }}
                    animate={{ rotate: 0, opacity: 1, scale: 1 }}
                    exit={{ rotate: 60, opacity: 0, scale: 0.7 }}
                    transition={{ duration: 0.16 }}
                    className="inline-flex"
                  >
                    <FiMoon aria-hidden="true" className="h-4 w-4" />
                  </motion.span>
                ) : (
                  <motion.span
                    key="sun"
                    initial={{ rotate: 60, opacity: 0, scale: 0.7 }}
                    animate={{ rotate: 0, opacity: 1, scale: 1 }}
                    exit={{ rotate: -60, opacity: 0, scale: 0.7 }}
                    transition={{ duration: 0.16 }}
                    className="inline-flex"
                  >
                    <FiSun aria-hidden="true" className="h-4 w-4 text-amber-300" />
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>

            <motion.button
              type="button"
              whileTap={{ scale: 0.92 }}
              onClick={() => setIsDrawerOpen(true)}
              aria-expanded={isDrawerOpen}
              aria-label="Buka panel menu semua layanan"
              title="Semua layanan"
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 text-slate-800 transition hover:border-blue-700 hover:bg-blue-50 hover:text-blue-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:border-blue-400 dark:hover:text-blue-300 md:w-auto md:px-3.5 lg:w-11 lg:px-0"
            >
              <FiMenu aria-hidden="true" className="h-4 w-4" />
              <span className="hidden text-xs font-bold md:inline lg:hidden">
                Menu
              </span>
            </motion.button>
          </div>
        </div>
      </header>

      <main
        id="main-content"
        className="flex w-full flex-1 flex-col items-stretch justify-start px-3 pb-28 pt-23 sm:px-6 sm:pt-25 md:pb-12 lg:px-8"
      >
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-4">
          <ZiswafCompletionProvider>
            <InspectProvider value={{ isInspectOpen }}>
              <Outlet />
            </InspectProvider>
          </ZiswafCompletionProvider>
        </div>
      </main>

      <footer className="print-hide mt-auto border-t border-slate-200 bg-white py-5 pb-28 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 md:pb-6">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-3 px-4 sm:flex-row sm:px-6 lg:px-8">
          <p className="font-semibold text-slate-700 dark:text-slate-200">
            SIPANDA Data Center · Layanan Digital Generus
          </p>
          <nav
            aria-label="Tautan footer"
            className="flex flex-wrap items-center justify-center gap-4"
          >
            <Link
              to="/"
              className="py-1 font-semibold text-slate-700 underline-offset-2 hover:text-blue-700 hover:underline dark:text-slate-200 dark:hover:text-blue-300"
            >
              Beranda
            </Link>
            <Link
              to="/digital-data/pengaduan"
              className="py-1 font-semibold text-slate-700 underline-offset-2 hover:text-blue-700 hover:underline dark:text-slate-200 dark:hover:text-blue-300"
            >
              Pengaduan
            </Link>
            <Link
              to="/digital-data/wilayah"
              className="py-1 font-semibold text-slate-700 underline-offset-2 hover:text-blue-700 hover:underline dark:text-slate-200 dark:hover:text-blue-300"
            >
              Data Wilayah
            </Link>
            {FEATURE_FLAGS.ziswafEnabled ? (
              <Link
                to="/digital-data/ziswaf"
                className="py-1 font-semibold text-emerald-800 underline-offset-2 hover:text-emerald-700 hover:underline dark:text-emerald-300"
              >
                ZISWAF Digital
              </Link>
            ) : (
              <Link
                to="/digital-data/presensi"
                className="py-1 font-semibold text-slate-700 underline-offset-2 hover:text-blue-700 hover:underline dark:text-slate-200 dark:hover:text-blue-300"
              >
                Presensi
              </Link>
            )}
          </nav>
        </div>
      </footer>

      {/* Mobile Bottom Tab Bar */}
      <nav
        aria-label="Navigasi bawah mobile"
        className="print-hide pointer-events-none fixed inset-x-0 bottom-0 z-40 px-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] md:hidden"
      >
        <div className="pointer-events-auto mx-auto grid max-w-md grid-cols-5 items-center gap-1 rounded-2xl border border-slate-200/95 bg-white/95 p-1.5 shadow-xl shadow-slate-900/12 backdrop-blur-md dark:border-slate-700/80 dark:bg-slate-900/95 dark:shadow-black/40">
          <Link
            to="/"
            aria-current={activeMobileTab === "home" ? "page" : undefined}
            className={`relative isolate flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1.5 text-[11px] font-bold transition-colors ${
              activeMobileTab === "home"
                ? "text-white"
                : "text-slate-700 dark:text-slate-200"
            }`}
          >
            {activeMobileTab === "home" ? (
              <motion.span
                layoutId="mobile-tab-pill"
                transition={{ type: "spring", stiffness: 420, damping: 32 }}
                className="absolute inset-0 -z-10 rounded-xl bg-blue-700"
              />
            ) : null}
            <FiHome aria-hidden="true" className="h-4.5 w-4.5" />
            <span>Beranda</span>
          </Link>

          <Link
            to="/digital-data/sensus"
            aria-current={activeMobileTab === "sensus" ? "page" : undefined}
            className={`relative isolate flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1.5 text-[11px] font-bold transition-colors ${
              activeMobileTab === "sensus"
                ? "text-white"
                : "text-slate-700 dark:text-slate-200"
            }`}
          >
            {activeMobileTab === "sensus" ? (
              <motion.span
                layoutId="mobile-tab-pill"
                transition={{ type: "spring", stiffness: 420, damping: 32 }}
                className="absolute inset-0 -z-10 rounded-xl bg-blue-700"
              />
            ) : null}
            <BiUser aria-hidden="true" className="h-4.5 w-4.5" />
            <span>Sensus</span>
          </Link>

          {FEATURE_FLAGS.ziswafEnabled ? (
            <Link
              to="/digital-data/ziswaf"
              aria-current={activeMobileTab === "ziswaf" ? "page" : undefined}
              className={`relative isolate flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1.5 text-[11px] font-bold transition-colors ${
                activeMobileTab === "ziswaf"
                  ? "text-white"
                  : "text-emerald-800 dark:text-emerald-300"
              }`}
            >
              {activeMobileTab === "ziswaf" ? (
                <motion.span
                  layoutId="mobile-tab-pill"
                  transition={{ type: "spring", stiffness: 420, damping: 32 }}
                  className="absolute inset-0 -z-10 rounded-xl bg-emerald-700"
                />
              ) : null}
              <FiHeart aria-hidden="true" className="h-4.5 w-4.5" />
              <span>ZISWAF</span>
            </Link>
          ) : (
            <Link
              to="/digital-data/cai"
              aria-current={activeMobileTab === "cai" ? "page" : undefined}
              className={`relative isolate flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1.5 text-[11px] font-bold transition-colors ${
                activeMobileTab === "cai"
                  ? "text-white"
                  : "text-slate-700 dark:text-slate-200"
              }`}
            >
              {activeMobileTab === "cai" ? (
                <motion.span
                  layoutId="mobile-tab-pill"
                  transition={{ type: "spring", stiffness: 420, damping: 32 }}
                  className="absolute inset-0 -z-10 rounded-xl bg-blue-700"
                />
              ) : null}
              <BiWater aria-hidden="true" className="h-4.5 w-4.5" />
              <span>CAI</span>
            </Link>
          )}

          <button
            type="button"
            onClick={() => setIsPaletteOpen(true)}
            className={`relative isolate flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1.5 text-[11px] font-bold transition-colors ${
              activeMobileTab === "search"
                ? "text-white"
                : "text-slate-700 dark:text-slate-200"
            }`}
          >
            {activeMobileTab === "search" ? (
              <motion.span
                layoutId="mobile-tab-pill"
                transition={{ type: "spring", stiffness: 420, damping: 32 }}
                className="absolute inset-0 -z-10 rounded-xl bg-blue-700"
              />
            ) : null}
            <FiSearch aria-hidden="true" className="h-4.5 w-4.5" />
            <span>Cari</span>
          </button>

          <button
            type="button"
            onClick={() => setIsDrawerOpen(true)}
            aria-expanded={isDrawerOpen}
            className={`relative isolate flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1.5 text-[11px] font-bold transition-colors ${
              activeMobileTab === "menu"
                ? "text-white"
                : "text-slate-700 dark:text-slate-200"
            }`}
          >
            {activeMobileTab === "menu" ? (
              <motion.span
                layoutId="mobile-tab-pill"
                transition={{ type: "spring", stiffness: 420, damping: 32 }}
                className="absolute inset-0 -z-10 rounded-xl bg-blue-700"
              />
            ) : null}
            <FiGrid aria-hidden="true" className="h-4.5 w-4.5" />
            <span>Menu</span>
          </button>
        </div>
      </nav>

      {/* Side Drawer: All SIPANDA Services & Quick Preferences */}
      <SideDrawer
        isOpen={isDrawerOpen}
        onClose={closeDrawer}
        title="Navigasi SIPANDA"
        subtitle="Semua modul layanan data center"
      >
        <div className="space-y-4">
          <button
            type="button"
            onClick={() => {
              closeDrawer();
              setIsPaletteOpen(true);
            }}
            className="flex min-h-12 w-full items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-left text-xs font-bold text-slate-800 transition hover:border-blue-700 hover:bg-blue-50 hover:text-blue-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:border-blue-400"
          >
            <span className="inline-flex items-center gap-2.5">
              <FiSearch aria-hidden="true" className="h-4 w-4 text-blue-700 dark:text-blue-300" />
              Cari layanan atau aksi cepat...
            </span>
            <kbd className="rounded border border-slate-300 bg-white px-1.5 py-0.5 text-[10px] font-bold text-slate-600 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-300">
              Ctrl K
            </kbd>
          </button>

          <div>
            <p className="mb-2 px-2 text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
              Halaman Utama
            </p>
            <Link
              to="/"
              onClick={closeDrawer}
              className={`flex min-h-12 items-center gap-3 rounded-xl px-3 py-2 text-sm font-bold transition ${
                isRouteActive("/", true)
                  ? "bg-blue-700 text-white"
                  : "text-slate-800 hover:bg-slate-100 dark:text-slate-100 dark:hover:bg-slate-800"
              }`}
            >
              <span
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                  isRouteActive("/", true)
                    ? "bg-white/20 text-white"
                    : "bg-slate-100 text-blue-700 dark:bg-slate-800 dark:text-blue-300"
                }`}
              >
                <FiHome aria-hidden="true" className="h-4 w-4" />
              </span>
              <span>Beranda Katalog</span>
            </Link>
          </div>

          <div>
            <p className="mb-2 px-2 text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
              Semua Modul Layanan ({SIPANDA_SERVICES.length})
            </p>
            <div className="space-y-1">
              {SIPANDA_SERVICES.map((srv) => {
                const active = isRouteActive(srv.path);
                const isEmerald = srv.accent === "emerald";

                return (
                  <Link
                    key={srv.id}
                    to={srv.path}
                    onClick={closeDrawer}
                    className={`flex min-h-12 items-center gap-3 rounded-xl px-3 py-2 transition ${
                      active
                        ? isEmerald
                          ? "bg-emerald-700 text-white"
                          : "bg-blue-700 text-white"
                        : "text-slate-800 hover:bg-slate-100 dark:text-slate-100 dark:hover:bg-slate-800"
                    }`}
                  >
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                        active
                          ? "bg-white/20 text-white"
                          : isEmerald
                            ? "bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
                            : "bg-slate-100 text-blue-700 dark:bg-slate-800 dark:text-blue-300"
                      }`}
                    >
                      {renderServiceIcon(srv.id)}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold">{srv.title}</p>
                      <p
                        className={`truncate text-xs ${
                          active
                            ? "text-white/85"
                            : "text-slate-600 dark:text-slate-300"
                        }`}
                      >
                        {srv.category}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>

          <div className="border-t border-slate-200 pt-3 dark:border-slate-800">
            <button
              type="button"
              onClick={toggleTheme}
              className="flex min-h-12 w-full items-center justify-between rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-bold text-slate-800 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
            >
              <span className="inline-flex items-center gap-2.5">
                {theme === "light" ? (
                  <FiMoon aria-hidden="true" className="h-4 w-4 text-blue-700" />
                ) : (
                  <FiSun aria-hidden="true" className="h-4 w-4 text-amber-300" />
                )}
                <span>
                  {theme === "light"
                    ? "Beralih ke Mode Gelap"
                    : "Beralih ke Mode Terang"}
                </span>
              </span>
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-700 dark:bg-slate-700 dark:text-slate-200">
                {theme === "light" ? "Terang" : "Gelap"}
              </span>
            </button>
          </div>
        </div>
      </SideDrawer>

      {/* Global Command Palette */}
      <CommandPalette isOpen={isPaletteOpen} onClose={closePalette} />

      <OfflineBanner />
    </div>
  );
};

const Layout = () => (
  <SmoothScrollProvider>
    <LayoutShell />
  </SmoothScrollProvider>
);

export default Layout;
