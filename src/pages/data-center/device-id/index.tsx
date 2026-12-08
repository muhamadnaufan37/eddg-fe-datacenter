import { useState } from "react";
import { DeviceUUID } from "device-uuid";
import { FiArrowLeft, FiRefreshCcw, FiShield, FiSmartphone } from "react-icons/fi";
import { Link } from "react-router-dom";

import Breadcrumb from "../../../components/ui/Breadcrumb";
import CopyButton from "../../../components/ui/CopyButton";
import { usePageTitle } from "../../../hooks/usePageTitle";
import { showToast } from "../../../services/toast";

interface DeviceDetails {
  browser: string;
  os: string;
  platform: string;
  isMobile: boolean;
  isTablet: boolean;
  isDesktop: boolean;
}

const readCurrentDevice = (): { id: string; info: DeviceDetails } => {
  const device = new DeviceUUID();
  const info = device.parse();
  return {
    id: device.get(),
    info: {
      browser: info.browser || "-",
      os: info.os || "-",
      platform: info.platform || "-",
      isMobile: Boolean(info.isMobile),
      isTablet: Boolean(info.isTablet),
      isDesktop: Boolean(info.isDesktop),
    },
  };
};

const DeviceIdPage = () => {
  usePageTitle("Device ID Checker");

  const [snapshot, setSnapshot] = useState(() => readCurrentDevice());

  const handleRefresh = () => {
    setSnapshot(readCurrentDevice());
    showToast("info", "Diperbarui", "Informasi perangkat berhasil dimuat ulang.");
  };

  return (
    <div className="w-full space-y-5">
      <Breadcrumb
        items={[{ label: "Beranda", to: "/" }, { label: "Cek Device ID" }]}
      />

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900">
        <div className="bg-blue-800 px-5 py-6 text-white dark:bg-slate-800 sm:px-6 sm:py-7">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                Device ID Checker
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-blue-100 dark:text-slate-200">
                Menampilkan identitas perangkat berbasis browser (`device_id`)
                untuk kebutuhan pengecekan perangkat.
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={handleRefresh}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-white px-4 text-xs font-bold text-blue-800 transition hover:bg-blue-50"
              >
                <FiRefreshCcw aria-hidden="true" className="h-4 w-4" />
                Muat Ulang
              </button>
              <Link
                to="/"
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-white/40 bg-white/10 px-4 text-xs font-bold text-white transition hover:bg-white/20"
              >
                <FiArrowLeft aria-hidden="true" className="h-4 w-4" />
                Beranda
              </Link>
            </div>
          </div>
        </div>

        <div className="grid gap-5 p-5 sm:p-6 lg:grid-cols-[1.25fr_0.75fr]">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-700 dark:bg-slate-950/60">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-700 text-white dark:bg-blue-400 dark:text-slate-950">
                <FiSmartphone aria-hidden="true" className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                  Device UUID
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  Salin kode ini untuk keperluan verifikasi perangkat.
                </p>
              </div>
            </div>

            <div className="mt-4 break-all rounded-xl border border-dashed border-slate-300 bg-white p-4 font-mono text-base font-bold text-slate-900 dark:border-slate-600 dark:bg-slate-900 dark:text-white sm:text-lg">
              {snapshot.id || "-"}
            </div>

            <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
              <CopyButton
                value={snapshot.id}
                label="Salin Device ID"
                copiedLabel="Device ID Disalin"
                onCopied={() =>
                  showToast("success", "Berhasil", "Device ID berhasil disalin.")
                }
                onError={() =>
                  showToast("error", "Gagal", "Gagal menyalin Device ID.")
                }
                className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-blue-700 px-4 text-sm font-bold text-white transition hover:bg-blue-800 dark:bg-blue-400 dark:text-slate-950 dark:hover:bg-blue-300"
              />
              <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                Gunakan tombol muat ulang jika ingin menghitung ulang data
                perangkat dari browser saat ini.
              </p>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
            <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-950/50">
              <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                <FiShield aria-hidden="true" className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
                <span className="text-xs font-bold">Browser</span>
              </div>
              <p className="mt-2 text-base font-bold text-slate-900 dark:text-white">
                {snapshot.info.browser}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-950/50">
              <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                <FiShield aria-hidden="true" className="h-4 w-4 text-blue-700 dark:text-blue-400" />
                <span className="text-xs font-bold">Sistem Operasi</span>
              </div>
              <p className="mt-2 text-base font-bold text-slate-900 dark:text-white">
                {snapshot.info.os}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-950/50 sm:col-span-3 lg:col-span-1">
              <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                <FiShield aria-hidden="true" className="h-4 w-4 text-amber-700 dark:text-amber-400" />
                <span className="text-xs font-bold">Platform</span>
              </div>
              <p className="mt-2 text-base font-bold text-slate-900 dark:text-white">
                {snapshot.info.platform}
              </p>
              <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs font-bold">
                <span
                  className={`rounded-lg px-2 py-1.5 ${
                    snapshot.info.isDesktop
                      ? "bg-emerald-100 text-emerald-900 dark:bg-emerald-900/40 dark:text-emerald-200"
                      : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                  }`}
                >
                  Desktop
                </span>
                <span
                  className={`rounded-lg px-2 py-1.5 ${
                    snapshot.info.isTablet
                      ? "bg-emerald-100 text-emerald-900 dark:bg-emerald-900/40 dark:text-emerald-200"
                      : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                  }`}
                >
                  Tablet
                </span>
                <span
                  className={`rounded-lg px-2 py-1.5 ${
                    snapshot.info.isMobile
                      ? "bg-emerald-100 text-emerald-900 dark:bg-emerald-900/40 dark:text-emerald-200"
                      : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                  }`}
                >
                  Mobile
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default DeviceIdPage;
