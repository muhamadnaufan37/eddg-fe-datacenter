import { useEffect } from "react";
import {
  FiAlertCircle,
  FiArrowRight,
  FiCheckCircle,
  FiCreditCard,
  FiGrid,
  FiLayers,
  FiRefreshCw,
  FiShield,
  FiSmartphone,
  FiX,
  FiZap,
} from "react-icons/fi";
import type {
  DonationType,
  EwalletProvider,
  PaymentMethod,
  PaymentMode,
  VaBank,
} from "../../../services/ziswaf";
import { QRIS_MAX_AMOUNT, formatRupiah } from "./formatters";

const coreApiMethods: Array<{
  value: Exclude<PaymentMethod, "snap">;
  title: string;
  subtitle: string;
}> = [
  {
    value: "qris",
    title: "QRIS",
    subtitle: "Scan dari semua e-wallet & m-banking",
  },
  {
    value: "va",
    title: "Virtual Account",
    subtitle: "Transfer bank otomatis (6 bank)",
  },
  {
    value: "ewallet",
    title: "E-Wallet",
    subtitle: "GoPay & ShopeePay langsung",
  },
];

const vaBanks: Array<{ value: VaBank; label: string; hint?: string }> = [
  { value: "bca", label: "BCA" },
  { value: "bni", label: "BNI" },
  { value: "bri", label: "BRI" },
  { value: "mandiri", label: "Mandiri", hint: "Bill Payment" },
  { value: "cimb", label: "CIMB Niaga" },
  { value: "permata", label: "Permata" },
];

const ewalletProviders: Array<{ value: EwalletProvider; label: string }> = [
  { value: "gopay", label: "GoPay" },
  { value: "shopeepay", label: "ShopeePay" },
];

interface PaymentMethodModalProps {
  donationType: DonationType;
  amount: number;
  donorName: string;
  paymentMode: PaymentMode;
  coreMethod: Exclude<PaymentMethod, "snap">;
  vaBank: VaBank;
  ewalletProvider: EwalletProvider;
  isSubmitting: boolean;
  error: string;
  onPaymentModeChange: (mode: PaymentMode) => void;
  onCoreMethodChange: (method: Exclude<PaymentMethod, "snap">) => void;
  onVaBankChange: (bank: VaBank) => void;
  onEwalletProviderChange: (provider: EwalletProvider) => void;
  onConfirm: () => void;
  onClose: () => void;
}

const PaymentMethodModal = ({
  donationType,
  amount,
  donorName,
  paymentMode,
  coreMethod,
  vaBank,
  ewalletProvider,
  isSubmitting,
  error,
  onPaymentModeChange,
  onCoreMethodChange,
  onVaBankChange,
  onEwalletProviderChange,
  onConfirm,
  onClose,
}: PaymentMethodModalProps) => {
  const isQrisUnavailable = amount > QRIS_MAX_AMOUNT;

  useEffect(() => {
    if (isQrisUnavailable && coreMethod === "qris") {
      onCoreMethodChange("va");
    }
  }, [coreMethod, isQrisUnavailable, onCoreMethodChange]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isSubmitting) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isSubmitting, onClose]);

  const activeCoreMethod =
    isQrisUnavailable && coreMethod === "qris" ? "va" : coreMethod;

  const confirmLabel = (() => {
    if (isSubmitting) {
      return paymentMode === "snap"
        ? "Menyiapkan Midtrans Snap..."
        : "Menyiapkan Pembayaran...";
    }
    if (paymentMode === "snap") {
      return "Bayar via Midtrans Snap";
    }
    if (activeCoreMethod === "qris") {
      return "Buat Kode QRIS";
    }
    if (activeCoreMethod === "va") {
      return `Buat VA ${vaBank.toUpperCase()}`;
    }
    return `Bayar via ${ewalletProvider === "shopeepay" ? "ShopeePay" : "GoPay"}`;
  })();

  return (
    <div
      className="animate-fade-in-backdrop fixed inset-0 z-60 flex items-end justify-center bg-slate-950/60 p-0 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isSubmitting) {
          onClose();
        }
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="payment-method-modal-title"
        className="animate-slide-up-sheet flex max-h-[92dvh] w-full max-w-xl flex-col overflow-hidden rounded-t-3xl border border-b-0 border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900"
      >
        {/* Bottom-sheet handle */}
        <div className="flex justify-center bg-linear-to-r from-emerald-50 via-teal-50/70 to-cyan-50/60 pt-3 dark:from-emerald-950/30 dark:via-teal-950/20 dark:to-cyan-950/20">
          <span className="h-1.5 w-12 rounded-full bg-slate-300 dark:bg-slate-600" />
        </div>

        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-emerald-100 bg-linear-to-r from-emerald-50 via-teal-50/70 to-cyan-50/60 px-5 pb-4 pt-3 dark:border-emerald-900/50 dark:from-emerald-950/30 dark:via-teal-950/20 dark:to-cyan-950/20">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
              Midtrans Payment Gateway
            </p>
            <h2
              id="payment-method-modal-title"
              className="mt-1 text-base font-extrabold text-slate-900 dark:text-white"
            >
              Pilih Metode Pembayaran
            </h2>
          </div>
          <button
            type="button"
            disabled={isSubmitting}
            onClick={onClose}
            aria-label="Tutup pilihan metode pembayaran"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-slate-500 transition hover:bg-white hover:text-slate-900 disabled:opacity-40 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <FiX />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="space-y-4 overflow-y-auto p-5">
          {/* Compact Donation Summary */}
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-emerald-100 bg-emerald-50/70 px-4 py-3 dark:border-emerald-900/50 dark:bg-emerald-950/25">
            <div className="min-w-0">
              <p className="text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                <span className="capitalize">{donationType}</span> ·{" "}
                <span className="truncate">{donorName || "Hamba Allah"}</span>
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Total donasi yang akan dibayarkan
              </p>
            </div>
            <strong className="shrink-0 text-lg font-extrabold text-emerald-900 dark:text-emerald-200">
              {formatRupiah(amount)}
            </strong>
          </div>

          {/* Mode Selection: Snap vs Core API */}
          <div className="grid gap-2.5 sm:grid-cols-2">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => onPaymentModeChange("snap")}
              aria-pressed={paymentMode === "snap"}
              className={`rounded-2xl border p-3.5 text-left transition-all ${
                paymentMode === "snap"
                  ? "border-emerald-500 bg-linear-to-br from-emerald-50 to-teal-50 shadow-md shadow-emerald-500/10 ring-2 ring-emerald-500/10 dark:border-emerald-500 dark:from-emerald-400/10 dark:to-teal-400/5"
                  : "border-slate-200 hover:border-emerald-300 dark:border-slate-700 dark:hover:border-emerald-700"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 text-sm font-extrabold text-slate-900 dark:text-white">
                  <FiZap className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                  Midtrans Snap
                </span>
                <span className="rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-bold text-white">
                  Default
                </span>
              </div>
              <p className="mt-1.5 text-[11px] leading-snug text-slate-500 dark:text-slate-400">
                Popup pembayaran lengkap: QRIS, VA, E-Wallet, Kartu & lainnya
                dalam 1 jendela.
              </p>
            </button>

            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => onPaymentModeChange("core_api")}
              aria-pressed={paymentMode === "core_api"}
              className={`rounded-2xl border p-3.5 text-left transition-all ${
                paymentMode === "core_api"
                  ? "border-emerald-500 bg-linear-to-br from-emerald-50 to-teal-50 shadow-md shadow-emerald-500/10 ring-2 ring-emerald-500/10 dark:border-emerald-500 dark:from-emerald-400/10 dark:to-teal-400/5"
                  : "border-slate-200 hover:border-emerald-300 dark:border-slate-700 dark:hover:border-emerald-700"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 text-sm font-extrabold text-slate-900 dark:text-white">
                  <FiLayers className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                  Pembayaran Langsung
                </span>
                {paymentMode === "core_api" && (
                  <FiCheckCircle className="h-4 w-4 text-emerald-600 dark:text-emerald-300" />
                )}
              </div>
              <p className="mt-1.5 text-[11px] leading-snug text-slate-500 dark:text-slate-400">
                Tampilkan QRIS, Nomor VA bank, atau tautan GoPay/ShopeePay
                langsung tanpa popup.
              </p>
            </button>
          </div>

          {/* Core API sub-options */}
          {paymentMode === "core_api" && (
            <div className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-700 dark:bg-slate-800/40">
              {isQrisUnavailable && (
                <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-2.5 text-[11px] leading-relaxed text-amber-800 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200">
                  <FiAlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  <span>
                    Nominal di atas <strong>IDR 10.000.000</strong> tidak dapat
                    menggunakan QRIS. Silakan pilih{" "}
                    <strong>Virtual Account</strong>, <strong>E-Wallet</strong>,
                    atau <strong>Midtrans Snap</strong>.
                  </span>
                </div>
              )}

              <div className="grid gap-2 sm:grid-cols-3">
                {coreApiMethods.map((item) => {
                  const isDisabledOption =
                    item.value === "qris" && isQrisUnavailable;
                  const isSelected =
                    !isDisabledOption && activeCoreMethod === item.value;
                  return (
                    <button
                      key={item.value}
                      type="button"
                      disabled={isSubmitting || isDisabledOption}
                      onClick={() => {
                        if (!isDisabledOption) onCoreMethodChange(item.value);
                      }}
                      aria-pressed={isSelected}
                      className={`rounded-xl border p-3 text-left transition-all ${
                        isDisabledOption
                          ? "cursor-not-allowed border-slate-200 bg-slate-100/80 opacity-60 dark:border-slate-700 dark:bg-slate-900/30"
                          : isSelected
                            ? "border-emerald-600 bg-white shadow-sm ring-1 ring-emerald-600/20 dark:border-emerald-500 dark:bg-slate-900"
                            : "border-slate-200 bg-white/60 hover:border-emerald-300 dark:border-slate-700 dark:bg-slate-900/50"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-slate-900 dark:text-white">
                          {item.value === "qris" && (
                            <FiGrid className="h-3.5 w-3.5 text-emerald-600" />
                          )}
                          {item.value === "va" && (
                            <FiCreditCard className="h-3.5 w-3.5 text-emerald-600" />
                          )}
                          {item.value === "ewallet" && (
                            <FiSmartphone className="h-3.5 w-3.5 text-emerald-600" />
                          )}
                          {item.title}
                        </span>
                        {isSelected && (
                          <FiCheckCircle className="h-3.5 w-3.5 text-emerald-600" />
                        )}
                      </div>
                      <p className="mt-1 text-[10px] leading-snug text-slate-500 dark:text-slate-400">
                        {isDisabledOption
                          ? "Tidak tersedia untuk nominal > IDR 10.000.000"
                          : item.subtitle}
                      </p>
                    </button>
                  );
                })}
              </div>

              {activeCoreMethod === "va" && (
                <div className="space-y-2 pt-1">
                  <p className="text-xs font-bold text-slate-700 dark:text-slate-200">
                    Pilih Bank Virtual Account
                  </p>
                  <div className="grid grid-cols-3 gap-2">
                    {vaBanks.map((bank) => {
                      const isSelected = vaBank === bank.value;
                      return (
                        <button
                          key={bank.value}
                          type="button"
                          disabled={isSubmitting}
                          onClick={() => onVaBankChange(bank.value)}
                          aria-pressed={isSelected}
                          className={`flex min-h-11 flex-col items-center justify-center rounded-xl border px-2 py-1.5 text-center transition ${
                            isSelected
                              ? "border-emerald-600 bg-emerald-600 text-white shadow-sm"
                              : "border-slate-200 bg-white text-slate-700 hover:border-emerald-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                          }`}
                        >
                          <span className="text-xs font-extrabold">
                            {bank.label}
                          </span>
                          {bank.hint && (
                            <span
                              className={`text-[9px] ${
                                isSelected
                                  ? "text-emerald-100"
                                  : "text-slate-400"
                              }`}
                            >
                              {bank.hint}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {activeCoreMethod === "ewallet" && (
                <div className="space-y-2 pt-1">
                  <p className="text-xs font-bold text-slate-700 dark:text-slate-200">
                    Pilih Penyedia E-Wallet
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {ewalletProviders.map((provider) => {
                      const isSelected = ewalletProvider === provider.value;
                      return (
                        <button
                          key={provider.value}
                          type="button"
                          disabled={isSubmitting}
                          onClick={() => onEwalletProviderChange(provider.value)}
                          aria-pressed={isSelected}
                          className={`min-h-11 rounded-xl border px-3 text-xs font-extrabold transition ${
                            isSelected
                              ? "border-emerald-600 bg-emerald-600 text-white shadow-sm"
                              : "border-slate-200 bg-white text-slate-700 hover:border-emerald-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                          }`}
                        >
                          {provider.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="flex items-start gap-2 rounded-xl bg-slate-50 p-3 text-[11px] leading-relaxed text-slate-600 dark:bg-slate-800/70 dark:text-slate-300">
            <FiShield className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
            Pembayaran diproses aman melalui Midtrans dengan konfirmasi status
            otomatis.
          </div>

          {error && (
            <p
              role="alert"
              className="flex items-start gap-2 rounded-xl bg-rose-50 p-3 text-xs text-rose-700 dark:bg-rose-400/10 dark:text-rose-300"
            >
              <FiAlertCircle className="mt-0.5 shrink-0" />
              {error}
            </p>
          )}
        </div>

        {/* Sticky Footer CTA */}
        <div className="border-t border-slate-200 bg-white px-5 py-4 dark:border-slate-700 dark:bg-slate-900">
          <button
            type="button"
            disabled={isSubmitting}
            onClick={onConfirm}
            className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 text-sm font-bold text-white shadow-lg shadow-emerald-700/15 transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-emerald-600 dark:hover:bg-emerald-500"
          >
            {isSubmitting ? (
              <FiRefreshCw className="animate-spin" />
            ) : (
              <FiCreditCard />
            )}
            {confirmLabel}
            {!isSubmitting && <FiArrowRight className="h-4 w-4" />}
          </button>
        </div>
      </section>
    </div>
  );
};

export default PaymentMethodModal;
