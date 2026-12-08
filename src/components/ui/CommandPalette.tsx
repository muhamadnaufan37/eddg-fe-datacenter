import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import {
  FiCheckSquare,
  FiCornerDownLeft,
  FiHeart,
  FiHome,
  FiMap,
  FiMessageCircle,
  FiMoon,
  FiSearch,
  FiSmartphone,
  FiSun,
  FiTruck,
  FiX,
} from "react-icons/fi";
import { BiUser, BiWater } from "react-icons/bi";
import {
  COMMAND_QUICK_ACTIONS,
  SIPANDA_SERVICES,
  type ServiceIconKey,
} from "../../config/services";
import { FEATURE_FLAGS } from "../../config/features";
import { useTheme } from "../../contexts/ThemeContext";
import { useSmoothScroll } from "./SmoothScrollProvider";

interface PaletteItem {
  id: string;
  title: string;
  subtitle: string;
  group: "Layanan" | "Aksi Cepat" | "Sistem";
  keywords: string[];
  iconKey: ServiceIconKey | "home" | "theme";
  accent?: "emerald" | "blue";
  run: () => void;
}

const renderPaletteIcon = (
  iconKey: PaletteItem["iconKey"],
  theme: "light" | "dark",
) => {
  switch (iconKey) {
    case "sensus":
      return <BiUser aria-hidden="true" className="h-4 w-4" />;
    case "cai":
      return <BiWater aria-hidden="true" className="h-4 w-4" />;
    case "presensi":
      return <FiCheckSquare aria-hidden="true" className="h-4 w-4" />;
    case "pengaduan":
      return <FiMessageCircle aria-hidden="true" className="h-4 w-4" />;
    case "wilayah":
      return <FiMap aria-hidden="true" className="h-4 w-4" />;
    case "ziswaf":
      return <FiHeart aria-hidden="true" className="h-4 w-4" />;
    case "sambara":
      return <FiTruck aria-hidden="true" className="h-4 w-4" />;
    case "device-id":
      return <FiSmartphone aria-hidden="true" className="h-4 w-4" />;
    case "home":
      return <FiHome aria-hidden="true" className="h-4 w-4" />;
    case "theme":
      return theme === "light" ? (
        <FiMoon aria-hidden="true" className="h-4 w-4" />
      ) : (
        <FiSun aria-hidden="true" className="h-4 w-4" />
      );
  }
};

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
}

const CommandPalette = ({ isOpen, onClose }: CommandPaletteProps) => {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const { pauseScroll, resumeScroll } = useSmoothScroll();
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const allItems = useMemo<PaletteItem[]>(() => {
    const go = (path: string) => {
      onClose();
      navigate(path);
    };

    const serviceItems: PaletteItem[] = SIPANDA_SERVICES.map((srv) => ({
      id: `srv-${srv.id}`,
      title: srv.title,
      subtitle: `${srv.code} · ${srv.category}`,
      group: "Layanan",
      keywords: [srv.title, srv.code, srv.category, srv.description, ...srv.tags],
      iconKey: srv.id,
      accent: srv.accent,
      run: () => go(srv.path),
    }));

    const quickItems: PaletteItem[] = COMMAND_QUICK_ACTIONS.map((act) => ({
      id: act.id,
      title: act.title,
      subtitle: act.subtitle,
      group: "Aksi Cepat",
      keywords: [act.title, act.subtitle, ...act.keywords],
      iconKey: act.iconKey,
      accent: act.iconKey === "ziswaf" ? "emerald" : "blue",
      run: () => go(act.path),
    }));

    const systemItems: PaletteItem[] = [
      {
        id: "sys-home",
        title: "Kembali ke Beranda",
        subtitle: "Buka halaman utama katalog layanan SIPANDA",
        group: "Sistem",
        keywords: ["beranda", "home", "utama"],
        iconKey: "home",
        run: () => go("/"),
      },
      {
        id: "sys-theme",
        title:
          theme === "light" ? "Aktifkan Mode Gelap" : "Aktifkan Mode Terang",
        subtitle: "Ubah tema tampilan antarmuka",
        group: "Sistem",
        keywords: ["tema", "theme", "dark", "light", "gelap", "terang"],
        iconKey: "theme",
        run: () => {
          toggleTheme();
          onClose();
        },
      },
    ];

    return [...serviceItems, ...quickItems, ...systemItems];
  }, [navigate, onClose, theme, toggleTheme]);

  const filtered = useMemo(() => {
    const cleaned = query.trim().toLowerCase();
    if (!cleaned) return allItems;
    return allItems.filter((item) =>
      item.keywords.some((kw) => kw.toLowerCase().includes(cleaned)),
    );
  }, [allItems, query]);

  const safeActiveIndex =
    filtered.length > 0 ? Math.min(activeIndex, filtered.length - 1) : 0;

  useEffect(() => {
    if (!isOpen) return;

    previousFocusRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    pauseScroll();

    const timer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 30);

    return () => {
      window.clearTimeout(timer);
      document.body.style.overflow = previousOverflow;
      resumeScroll();
      previousFocusRef.current?.focus();
    };
  }, [isOpen, pauseScroll, resumeScroll]);

  const handleClose = () => {
    setQuery("");
    setActiveIndex(0);
    onClose();
  };

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "Escape") {
      event.preventDefault();
      handleClose();
      return;
    }

    if (filtered.length === 0) return;

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((prev) => (prev + 1) % filtered.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((prev) => (prev - 1 + filtered.length) % filtered.length);
    } else if (event.key === "Enter") {
      event.preventDefault();
      filtered[safeActiveIndex]?.run();
    }
  };

  return (
    <AnimatePresence>
      {isOpen ? (
        <motion.div
          key="cmd-palette-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-80 flex items-end justify-center bg-slate-950/60 p-0 backdrop-blur-xs sm:items-start sm:p-6 sm:pt-[12vh]"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) handleClose();
          }}
        >
          <motion.section
            role="dialog"
            aria-modal="true"
            aria-label="Command Palette Pencarian Cepat"
            onKeyDown={handleKeyDown}
            initial={{ opacity: 0, y: 28, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 420, damping: 32 }}
            className="flex max-h-[82dvh] w-full max-w-xl flex-col overflow-hidden rounded-t-3xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900 sm:rounded-2xl"
          >
            <div className="flex justify-center pt-2.5 sm:hidden">
              <span className="h-1.5 w-12 rounded-full bg-slate-300 dark:bg-slate-600" />
            </div>

            <div className="flex items-center gap-3 border-b border-slate-200 px-4 py-3 dark:border-slate-800">
              <FiSearch
                aria-hidden="true"
                className="h-5 w-5 shrink-0 text-blue-700 dark:text-blue-400"
              />
              <label htmlFor="command-palette-input" className="sr-only">
                Cari layanan atau aksi cepat
              </label>
              <input
                ref={inputRef}
                id="command-palette-input"
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActiveIndex(0);
                }}
                placeholder={
                  FEATURE_FLAGS.ziswafEnabled
                    ? "Ketik nama layanan, aksi, atau tema (misal: ZISWAF, Sensus, Pajak)..."
                    : "Ketik nama layanan, aksi, atau tema (misal: Sensus, CAI, Presensi, Pajak)..."
                }
                className="min-w-0 flex-1 bg-transparent py-1.5 text-sm font-semibold text-slate-900 outline-none placeholder:font-normal placeholder:text-slate-500 dark:text-white dark:placeholder:text-slate-400"
              />
              <button
                type="button"
                onClick={handleClose}
                aria-label="Tutup Command Palette"
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
              >
                <FiX aria-hidden="true" className="h-4 w-4" />
              </button>
            </div>

            <div
              data-lenis-prevent
              role="listbox"
              aria-label="Hasil pencarian cepat"
              className="flex-1 overflow-y-auto p-2"
            >
              {filtered.length === 0 ? (
                <div className="px-4 py-10 text-center">
                  <p className="text-sm font-bold text-slate-900 dark:text-white">
                    Tidak ada hasil untuk &ldquo;{query}&rdquo;
                  </p>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                    {FEATURE_FLAGS.ziswafEnabled
                      ? "Coba kata kunci lain seperti Sensus, CAI, Presensi, ZISWAF, Wilayah, atau Pajak."
                      : "Coba kata kunci lain seperti Sensus, CAI, Presensi, Pengaduan, Wilayah, atau Pajak."}
                  </p>
                </div>
              ) : (
                (["Layanan", "Aksi Cepat", "Sistem"] as const).map((group) => {
                  const groupItems = filtered.filter(
                    (item) => item.group === group,
                  );
                  if (groupItems.length === 0) return null;

                  return (
                    <div key={group} className="mb-2 last:mb-0">
                      <p className="px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                        {group}
                      </p>
                      <div className="space-y-0.5">
                        {groupItems.map((item) => {
                          const flatIndex = filtered.indexOf(item);
                          const isActive = flatIndex === safeActiveIndex;
                          const isEmerald = item.accent === "emerald";

                          return (
                            <button
                              key={item.id}
                              type="button"
                              role="option"
                              aria-selected={isActive}
                              onMouseEnter={() => setActiveIndex(flatIndex)}
                              onClick={() => item.run()}
                              className={`flex min-h-12 w-full items-center justify-between gap-3 rounded-xl px-3 py-2 text-left transition ${
                                isActive
                                  ? isEmerald
                                    ? "bg-emerald-700 text-white"
                                    : "bg-blue-700 text-white"
                                  : "text-slate-800 hover:bg-slate-100 dark:text-slate-100 dark:hover:bg-slate-800"
                              }`}
                            >
                              <div className="flex min-w-0 items-center gap-3">
                                <span
                                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                                    isActive
                                      ? "bg-white/20 text-white"
                                      : isEmerald
                                        ? "bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
                                        : "bg-slate-100 text-blue-700 dark:bg-slate-800 dark:text-blue-300"
                                  }`}
                                >
                                  {renderPaletteIcon(item.iconKey, theme)}
                                </span>
                                <div className="min-w-0">
                                  <p className="truncate text-sm font-bold">
                                    {item.title}
                                  </p>
                                  <p
                                    className={`truncate text-xs ${
                                      isActive
                                        ? "text-white/85"
                                        : "text-slate-600 dark:text-slate-300"
                                    }`}
                                  >
                                    {item.subtitle}
                                  </p>
                                </div>
                              </div>
                              {isActive ? (
                                <FiCornerDownLeft
                                  aria-hidden="true"
                                  className="h-4 w-4 shrink-0 text-white/90"
                                />
                              ) : null}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <div className="hidden items-center justify-between border-t border-slate-200 bg-slate-50 px-4 py-2.5 text-[11px] font-medium text-slate-600 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-300 sm:flex">
              <span>Gunakan panah ↑ ↓ untuk navigasi, Enter untuk membuka</span>
              <span>ESC untuk menutup</span>
            </div>
          </motion.section>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
};

export default CommandPalette;
