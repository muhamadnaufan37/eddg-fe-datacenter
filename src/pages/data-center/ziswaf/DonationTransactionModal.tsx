import { useCallback, useEffect, useRef, useState } from "react";
import {
  FiAlertCircle,
  FiCheck,
  FiCheckCircle,
  FiClock,
  FiCopy,
  FiCreditCard,
  FiExternalLink,
  FiHash,
  FiPrinter,
  FiRefreshCw,
  FiRepeat,
  FiSmartphone,
  FiX,
} from "react-icons/fi";
import AccessibleModal from "../../../components/ui/AccessibleModal";
import {
  fetchDonation,
  getRetryAfterSeconds,
  getZiswafErrorMessage,
  type Donation,
  type DonationStatus,
} from "../../../services/ziswaf";
import { loadMidtransSnap } from "../../../utils/midtransSnap";
import {
  formatDateTimeId,
  formatPaymentMethodLabel,
  formatRemainingTime,
  formatRupiah,
} from "./formatters";

const POLL_INTERVAL_MS = 4_000;
const MANUAL_CHECK_COOLDOWN_MS = 3_000;

const statusClass: Record<DonationStatus, string> = {
  processing:
    "bg-blue-50 text-blue-700 ring-blue-600/20 dark:bg-blue-400/10 dark:text-blue-300 dark:ring-blue-400/20",
  pending:
    "bg-amber-50 text-amber-800 ring-amber-600/20 dark:bg-amber-400/10 dark:text-amber-300 dark:ring-amber-400/20",
  success:
    "bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-400/10 dark:text-emerald-300 dark:ring-emerald-400/20",
  expired:
    "bg-slate-100 text-slate-700 ring-slate-500/20 dark:bg-slate-700 dark:text-slate-300 dark:ring-slate-500/30",
  failed:
    "bg-rose-50 text-rose-700 ring-rose-600/20 dark:bg-rose-400/10 dark:text-rose-300 dark:ring-rose-400/20",
};

const statusLabel: Record<DonationStatus, string> = {
  processing: "Diproses",
  pending: "Menunggu pembayaran",
  success: "Berhasil",
  expired: "Kedaluwarsa",
  failed: "Gagal",
};

export const StatusBadge = ({ status }: { status: DonationStatus }) => (
  <span
    className={`relative inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold ring-1 ring-inset ${statusClass[status] ?? statusClass.pending}`}
  >
    {status === "pending" && (
      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-amber-500" />
    )}
    {status === "success" && <FiCheckCircle className="h-3 w-3" />}
    {status === "processing" && (
      <FiRefreshCw className="h-3 w-3 animate-spin" />
    )}
    {statusLabel[status] ?? status}
  </span>
);

const PaymentStatusAnimation = ({ status }: { status: DonationStatus }) => {
  if (status === "success") {
    return (
      <div className="relative flex h-28 items-center justify-center overflow-hidden rounded-2xl border border-emerald-200 bg-linear-to-br from-emerald-50 via-white to-teal-50 dark:border-emerald-800/60 dark:from-emerald-950/50 dark:via-slate-900 dark:to-teal-950/30">
        <span className="absolute h-24 w-24 animate-ping rounded-full border border-emerald-300/50" />
        <span className="absolute h-20 w-20 animate-pulse rounded-full bg-emerald-200/40 dark:bg-emerald-400/10" />
        <span className="relative flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500 text-white shadow-lg shadow-emerald-500/30">
          <FiCheckCircle className="h-7 w-7" />
        </span>
        <div className="absolute inset-x-0 bottom-2 text-center">
          <span className="text-xs font-extrabold text-emerald-700 dark:text-emerald-300">
            DONASI BERHASIL DITERIMA
          </span>
        </div>
      </div>
    );
  }

  if (status === "failed" || status === "expired") {
    const isExpired = status === "expired";
    return (
      <div
        className={`relative flex h-28 items-center justify-center overflow-hidden rounded-2xl border ${
          isExpired
            ? "border-slate-200 bg-linear-to-br from-slate-50 via-white to-slate-100 dark:border-slate-700 dark:from-slate-800 dark:via-slate-900 dark:to-slate-800"
            : "border-rose-200 bg-linear-to-br from-rose-50 via-white to-orange-50 dark:border-rose-900/60 dark:from-rose-950/40 dark:via-slate-900 dark:to-orange-950/20"
        }`}
      >
        <span
          className={`absolute h-20 w-20 animate-pulse rounded-full ${
            isExpired
              ? "bg-slate-200/70 dark:bg-slate-700/40"
              : "bg-rose-200/60 dark:bg-rose-500/10"
          }`}
        />
        <span
          className={`relative flex h-14 w-14 items-center justify-center rounded-full text-white shadow-lg ${
            isExpired
              ? "bg-slate-500 shadow-slate-500/20"
              : "bg-rose-500 shadow-rose-500/25"
          }`}
        >
          {isExpired ? <FiClock className="h-7 w-7" /> : <FiX className="h-7 w-7" />}
        </span>
        <div className="absolute inset-x-0 bottom-2 text-center">
          <span
            className={`text-xs font-extrabold ${
              isExpired
                ? "text-slate-600 dark:text-slate-300"
                : "text-rose-700 dark:text-rose-300"
            }`}
          >
            {isExpired ? "TRANSAKSI KEDALUWARSA" : "PEMBAYARAN GAGAL"}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex h-28 items-center justify-center overflow-hidden rounded-2xl border border-amber-200 bg-linear-to-br from-amber-50 via-white to-orange-50 dark:border-amber-900/60 dark:from-amber-950/30 dark:via-slate-900 dark:to-orange-950/20">
      <span className="absolute h-20 w-20 animate-pulse rounded-full bg-amber-200/60 dark:bg-amber-500/10" />
      <span className="absolute h-14 w-14 animate-spin rounded-full border-4 border-transparent border-r-amber-300 border-t-amber-500" />
      <span className="relative flex h-9 w-9 items-center justify-center rounded-full bg-white text-amber-600 shadow-md dark:bg-slate-900 dark:text-amber-300">
        <FiClock className="h-4 w-4" />
      </span>
      <div className="absolute inset-x-0 bottom-2 text-center">
        <span className="text-xs font-extrabold text-amber-700 dark:text-amber-300">
          {status === "processing"
            ? "MEMPROSES PEMBAYARAN"
            : "MENUNGGU PEMBAYARAN"}
        </span>
      </div>
    </div>
  );
};

interface DonationTransactionModalProps {
  donation: Donation;
  autoLaunchSnap?: boolean;
  refreshSession: () => Promise<void>;
  onDonationUpdated: (updated: Donation) => void;
  onChangePaymentMethod?: () => void;
  onClose: () => void;
  onCreateAnother: () => void;
}

const DonationTransactionModal = ({
  donation,
  autoLaunchSnap = false,
  refreshSession,
  onDonationUpdated,
  onChangePaymentMethod,
  onClose,
  onCreateAnother,
}: DonationTransactionModalProps) => {
  const [now, setNow] = useState(() => Date.now());
  const [isCheckingStatus, setIsCheckingStatus] = useState(false);
  const [statusCheckError, setStatusCheckError] = useState("");
  const [nextAllowedCheckAt, setNextAllowedCheckAt] = useState(0);
  const [isSnapLoading, setIsSnapLoading] = useState(false);
  const [isSnapOpen, setIsSnapOpen] = useState(false);
  const [snapNotice, setSnapNotice] = useState("");
  const [snapError, setSnapError] = useState("");
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const isCheckingRef = useRef(false);
  const nextAllowedCheckRef = useRef(0);
  const autoLaunchedUuidRef = useRef<string | null>(null);
  const donationRef = useRef(donation);
  useEffect(() => {
    donationRef.current = donation;
  }, [donation]);

  const isAwaitingPayment =
    donation.status === "pending" || donation.status === "processing";

  const copyValue = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(key);
      window.setTimeout(() => {
        setCopiedField((current) => (current === key ? null : current));
      }, 2000);
    } catch {
      setStatusCheckError("Gagal menyalin ke clipboard.");
    }
  };

  const syncDonationStatus = useCallback(
    async (options?: { silent?: boolean; force?: boolean }) => {
      const current = donationRef.current;
      if (isCheckingRef.current) return;
      if (!options?.force && Date.now() < nextAllowedCheckRef.current) return;

      isCheckingRef.current = true;
      if (!options?.silent) {
        setIsCheckingStatus(true);
        setStatusCheckError("");
      }

      try {
        const updated = await fetchDonation(current.uuid, refreshSession);
        const cooldownUntil = Date.now() + MANUAL_CHECK_COOLDOWN_MS;
        nextAllowedCheckRef.current = cooldownUntil;
        setNextAllowedCheckAt(cooldownUntil);
        setStatusCheckError("");
        onDonationUpdated(updated);
      } catch (error) {
        const retryAfter = getRetryAfterSeconds(error);
        if (retryAfter) {
          const backoffUntil = Date.now() + retryAfter * 1000;
          nextAllowedCheckRef.current = backoffUntil;
          setNextAllowedCheckAt(backoffUntil);
        }
        if (!options?.silent || retryAfter) {
          setStatusCheckError(
            retryAfter
              ? `Pengecekan terlalu cepat. Menunggu ${retryAfter} detik.`
              : getZiswafErrorMessage(error),
          );
        }
      } finally {
        isCheckingRef.current = false;
        setIsCheckingStatus(false);
      }
    },
    [onDonationUpdated, refreshSession],
  );

  const handleOpenSnapPopup = useCallback(
    async (targetDonation: Donation) => {
      if (!targetDonation.snap_token) return;
      setIsSnapLoading(true);
      setSnapError("");
      setSnapNotice("");

      try {
        const snap = await loadMidtransSnap({
          snapJsUrl: targetDonation.payment_instructions?.snap_js_url,
          clientKey: targetDonation.client_key,
          isProduction: targetDonation.is_production,
        });

        setIsSnapLoading(false);
        setIsSnapOpen(true);

        snap.pay(targetDonation.snap_token, {
          onSuccess: () => {
            setIsSnapOpen(false);
            setSnapNotice(
              "Pembayaran diterima oleh Midtrans. Menyinkronkan status donasi...",
            );
            void syncDonationStatus({ force: true });
          },
          onPending: () => {
            setIsSnapOpen(false);
            setSnapNotice(
              "Instruksi pembayaran siap. Status akan diperbarui otomatis setelah pembayaran masuk.",
            );
            void syncDonationStatus({ force: true });
          },
          onError: () => {
            setIsSnapOpen(false);
            setSnapError(
              "Pembayaran di popup Midtrans gagal atau dibatalkan. Anda bisa mencoba lagi atau memakai tautan pembayaran.",
            );
            void syncDonationStatus({ force: true });
          },
          onClose: () => {
            setIsSnapOpen(false);
            void syncDonationStatus({ silent: true, force: true });
          },
        });
      } catch (error) {
        setIsSnapLoading(false);
        setIsSnapOpen(false);
        setSnapError(getZiswafErrorMessage(error));
      }
    },
    [syncDonationStatus],
  );

  useEffect(() => {
    if (
      !autoLaunchSnap ||
      !isAwaitingPayment ||
      !donation.snap_token ||
      autoLaunchedUuidRef.current === donation.uuid
    ) {
      return;
    }
    autoLaunchedUuidRef.current = donation.uuid;
    void handleOpenSnapPopup(donation);
  }, [autoLaunchSnap, donation, handleOpenSnapPopup, isAwaitingPayment]);

  useEffect(() => {
    if (!isAwaitingPayment) return;
    const tickTimer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(tickTimer);
  }, [isAwaitingPayment]);

  useEffect(() => {
    if (!isAwaitingPayment) return;
    const pollTimer = window.setInterval(() => {
      void syncDonationStatus({ silent: true });
    }, POLL_INTERVAL_MS);
    return () => window.clearInterval(pollTimer);
  }, [donation.uuid, isAwaitingPayment, syncDonationStatus]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isSnapOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isSnapOpen, onClose]);

  const instructions = donation.payment_instructions ?? null;
  const qrImageUrl =
    instructions?.qr_url ?? donation.qr_url ?? donation.qris_image ?? null;
  const qrString = instructions?.qr_string ?? null;
  const vaBank = (instructions?.bank ?? donation.bank ?? "").toUpperCase();
  const vaNumber = instructions?.va_number ?? null;
  const billerCode = instructions?.biller_code ?? null;
  const billKey = instructions?.bill_key ?? null;
  const deeplinkUrl = instructions?.deeplink_url ?? null;
  const paymentUrl = donation.payment_url ?? instructions?.payment_url ?? null;
  const isMandiriVa =
    vaBank === "MANDIRI" || Boolean(billerCode || billKey);
  const isSnapMode =
    donation.mode === "snap" ||
    donation.metode === "snap" ||
    Boolean(donation.snap_token);
  const isVaMode =
    donation.metode === "va" || Boolean(vaNumber || billerCode || billKey);
  const isEwalletMode =
    donation.metode === "ewallet" || Boolean(deeplinkUrl);
  const totalPayable = donation.total_amount ?? donation.amount;
  const remainingTime = formatRemainingTime(donation.expired_at, now);
  const secondsUntilManualCheck = Math.max(
    0,
    Math.ceil((nextAllowedCheckAt - now) / 1000),
  );
  const ewalletName =
    donation.ewallet_provider?.toLowerCase() === "shopeepay"
      ? "ShopeePay"
      : donation.ewallet_provider?.toLowerCase() === "gopay"
        ? "GoPay"
        : "E-Wallet";

  return (
    <AccessibleModal
      isOpen
      onClose={onClose}
      labelledBy="donation-details-title"
      disableClose={isSnapOpen}
      variant="sheet"
      maxWidthClass="max-w-xl"
      zIndexClass="z-60"
    >
      <div className="max-h-[92dvh] overflow-y-auto">
        <div className="print-hide flex justify-center bg-linear-to-r from-emerald-50 via-teal-50/70 to-cyan-50/60 pt-3 dark:from-emerald-950/30 dark:via-teal-950/20 dark:to-cyan-950/20">
          <span className="h-1.5 w-12 rounded-full bg-slate-300 dark:bg-slate-600" />
        </div>
        <div className="relative flex items-start justify-between gap-3 overflow-hidden border-b border-emerald-100 bg-linear-to-r from-emerald-50 via-teal-50/70 to-cyan-50/60 px-4 pb-4 pt-3 dark:border-emerald-900/50 dark:from-emerald-950/30 dark:via-teal-950/20 dark:to-cyan-950/20 sm:px-5 sm:pb-5">
          <div className="pointer-events-none absolute -right-8 -top-10 h-24 w-24 rounded-full bg-emerald-300/20 blur-xl" />
          <div className="min-w-0">
            <p className="relative text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
              {donation.status === "success"
                ? "Bukti donasi ZISWAF"
                : "Transaksi donasi"}
            </p>
            <p
              id="donation-details-title"
              className="relative mt-1 text-base font-extrabold capitalize text-slate-900 dark:text-white"
            >
              {donation.donation_type} · {formatPaymentMethodLabel(donation)}
            </p>
            {donation.order_id && (
              <p className="relative mt-0.5 flex items-center gap-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                <FiHash className="h-3 w-3 shrink-0" />
                <span className="truncate font-mono">{donation.order_id}</span>
              </p>
            )}
          </div>
          <div className="flex items-center gap-2">
            <StatusBadge status={donation.status} />
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup detail transaksi"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-slate-500 transition hover:bg-white hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
            >
              <FiX />
            </button>
          </div>
        </div>

        <div className="space-y-4 p-4 sm:p-5">
          <PaymentStatusAnimation status={donation.status} />

          {isAwaitingPayment && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-200/80 bg-amber-50/70 px-3.5 py-2.5 text-xs text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200">
              <span className="inline-flex items-center gap-2 font-semibold">
                <span className="h-2 w-2 animate-ping rounded-full bg-amber-500" />
                Auto-sync status aktif setiap 4 detik
              </span>
              {remainingTime && (
                <span className="inline-flex items-center gap-1 rounded-full bg-white/80 px-2.5 py-0.5 font-mono font-bold text-amber-800 dark:bg-slate-900/80 dark:text-amber-200">
                  <FiClock className="h-3 w-3" />
                  Batas bayar: {remainingTime}
                </span>
              )}
            </div>
          )}

          {snapNotice && isAwaitingPayment && (
            <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-200">
              <FiCheckCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{snapNotice}</span>
            </div>
          )}

          {snapError && isAwaitingPayment && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-200"
            >
              <FiAlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{snapError}</span>
            </div>
          )}

          {/* SUCCESS RECEIPT */}
          {donation.status === "success" && (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4 text-center dark:border-emerald-900/50 dark:bg-emerald-950/20">
              <p className="text-sm font-extrabold text-emerald-900 dark:text-emerald-200">
                Jazakumullahu Khairan Katsiran
              </p>
              <p className="mt-1 text-xs leading-relaxed text-emerald-800/90 dark:text-emerald-300/90">
                Terima kasih atas donasi{" "}
                <span className="font-bold capitalize">
                  {donation.donation_type}
                </span>{" "}
                Anda. Semoga menjadi amal jariyah dan membawa keberkahan.
              </p>
              <dl className="mt-4 grid grid-cols-2 gap-2 text-left text-xs">
                <div className="rounded-xl bg-white/90 p-2.5 dark:bg-slate-900/80">
                  <dt className="text-[11px] text-slate-500 dark:text-slate-400">
                    Waktu Lunas
                  </dt>
                  <dd className="mt-0.5 font-bold text-slate-900 dark:text-white">
                    {formatDateTimeId(donation.paid_at ?? donation.created_at)}
                  </dd>
                </div>
                <div className="rounded-xl bg-white/90 p-2.5 dark:bg-slate-900/80">
                  <dt className="text-[11px] text-slate-500 dark:text-slate-400">
                    Donatur
                  </dt>
                  <dd className="mt-0.5 truncate font-bold text-slate-900 dark:text-white">
                    {donation.donor_name || "Hamba Allah"}
                  </dd>
                </div>
              </dl>
            </div>
          )}

          {/* MODE SNAP INSTRUCTIONS */}
          {isAwaitingPayment && isSnapMode && (
            <div className="rounded-2xl border border-emerald-200 bg-linear-to-b from-emerald-50/70 to-white p-4 dark:border-emerald-900/60 dark:from-emerald-950/20 dark:to-slate-900">
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm">
                  <FiCreditCard className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-extrabold text-slate-900 dark:text-white">
                    Pembayaran via Midtrans Snap
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    Selesaikan pembayaran melalui jendela popup Midtrans Snap.
                    Jika popup belum muncul atau terblokir browser, klik tombol
                    di bawah ini.
                  </p>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {donation.snap_token && (
                  <button
                    type="button"
                    disabled={isSnapLoading}
                    onClick={() => void handleOpenSnapPopup(donation)}
                    className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 text-xs font-bold text-white shadow-md shadow-emerald-700/15 transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-emerald-600 dark:hover:bg-emerald-500"
                  >
                    {isSnapLoading ? (
                      <FiRefreshCw className="animate-spin" />
                    ) : (
                      <FiCreditCard />
                    )}
                    {isSnapLoading
                      ? "Memuat Popup Midtrans..."
                      : "Buka Popup Midtrans"}
                  </button>
                )}
                {paymentUrl && (
                  <a
                    href={paymentUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-emerald-300 bg-white px-4 text-xs font-bold text-emerald-800 transition hover:bg-emerald-50 dark:border-emerald-800 dark:bg-slate-900 dark:text-emerald-300 dark:hover:bg-emerald-950/40"
                  >
                    <FiExternalLink />
                    Halaman Midtrans
                  </a>
                )}
              </div>
            </div>
          )}

          {/* MODE CORE API: VIRTUAL ACCOUNT */}
          {isAwaitingPayment && !isSnapMode && isVaMode && (
            <div className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50/80 p-4 dark:border-slate-700 dark:bg-slate-800/60">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Transfer Virtual Account
                </span>
                {vaBank && (
                  <span className="rounded-lg bg-emerald-600 px-2.5 py-1 text-xs font-extrabold tracking-wide text-white">
                    {vaBank}
                  </span>
                )}
              </div>

              {isMandiriVa ? (
                <div className="space-y-2.5">
                  {billerCode && (
                    <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900">
                      <div className="min-w-0">
                        <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                          Kode Perusahaan (Biller Code)
                        </p>
                        <p className="mt-0.5 font-mono text-lg font-extrabold tracking-wider text-slate-900 dark:text-white">
                          {billerCode}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => void copyValue("biller_code", billerCode)}
                        className="inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-bold text-slate-700 transition hover:border-emerald-400 hover:text-emerald-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                      >
                        {copiedField === "biller_code" ? (
                          <>
                            <FiCheck className="text-emerald-600" />
                            Disalin
                          </>
                        ) : (
                          <>
                            <FiCopy />
                            Salin
                          </>
                        )}
                      </button>
                    </div>
                  )}
                  {billKey && (
                    <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900">
                      <div className="min-w-0">
                        <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                          Kode Bayar (Bill Key)
                        </p>
                        <p className="mt-0.5 break-all font-mono text-lg font-extrabold tracking-wider text-slate-900 dark:text-white">
                          {billKey}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => void copyValue("bill_key", billKey)}
                        className="inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-bold text-slate-700 transition hover:border-emerald-400 hover:text-emerald-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                      >
                        {copiedField === "bill_key" ? (
                          <>
                            <FiCheck className="text-emerald-600" />
                            Disalin
                          </>
                        ) : (
                          <>
                            <FiCopy />
                            Salin
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>
              ) : vaNumber ? (
                <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3.5 dark:border-slate-700 dark:bg-slate-900">
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      Nomor Virtual Account
                    </p>
                    <p className="mt-0.5 break-all font-mono text-lg font-extrabold tracking-wider text-slate-900 dark:text-white">
                      {vaNumber}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void copyValue("va_number", vaNumber)}
                    className="inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-bold text-slate-700 transition hover:border-emerald-400 hover:text-emerald-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  >
                    {copiedField === "va_number" ? (
                      <>
                        <FiCheck className="text-emerald-600" />
                        Disalin
                      </>
                    ) : (
                      <>
                        <FiCopy />
                        Salin
                      </>
                    )}
                  </button>
                </div>
              ) : (
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  Nomor Virtual Account sedang disiapkan. Silakan klik Perbarui
                  status sesaat lagi.
                </p>
              )}

              <p className="text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                {isMandiriVa
                  ? "Buka Livin' by Mandiri → Bayar → Multipayment, lalu masukkan Kode Perusahaan dan Kode Bayar di atas."
                  : `Lakukan transfer melalui m-banking, internet banking, atau ATM ${vaBank || "bank terkait"} sesuai nominal tagihan di bawah.`}
              </p>
            </div>
          )}

          {/* MODE CORE API: QRIS & E-WALLET */}
          {isAwaitingPayment && !isSnapMode && !isVaMode && (
            <div className="space-y-3">
              {qrImageUrl ? (
                <div className="relative flex flex-col items-center gap-3 overflow-hidden rounded-2xl border border-slate-200 bg-linear-to-b from-slate-50 to-white p-5 dark:border-slate-700 dark:from-slate-800 dark:to-slate-900">
                  <div className="absolute left-1/2 top-24 h-44 w-44 -translate-x-1/2 rounded-full bg-emerald-300/15 blur-2xl" />
                  <div className="relative rounded-2xl border border-slate-200 bg-white p-3 shadow-xl shadow-slate-900/10 dark:border-slate-600">
                    {donation.status === "pending" && (
                      <span className="absolute -right-2 -top-2 flex h-5 w-5">
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                        <span className="relative inline-flex h-5 w-5 rounded-full border-2 border-white bg-emerald-500 dark:border-slate-900" />
                      </span>
                    )}
                    <img
                      src={qrImageUrl}
                      width={208}
                      height={208}
                      alt={
                        isEwalletMode
                          ? `QR pembayaran ${ewalletName}`
                          : "QRIS pembayaran donasi"
                      }
                      className="aspect-square w-52 max-w-full rounded-lg object-contain"
                    />
                  </div>
                  <p className="relative text-center text-xs font-semibold text-slate-600 dark:text-slate-300">
                    {isEwalletMode
                      ? `Pindai QR dengan aplikasi ${ewalletName} atau buka aplikasi langsung di bawah`
                      : "Pindai QRIS menggunakan aplikasi pembayaran pilihan Anda"}
                  </p>
                </div>
              ) : qrString ? (
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                      Kode QRIS String
                    </span>
                    <button
                      type="button"
                      onClick={() => void copyValue("qr_string", qrString)}
                      className="inline-flex min-h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-bold text-slate-700 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-200"
                    >
                      {copiedField === "qr_string" ? (
                        <>
                          <FiCheck className="text-emerald-600" />
                          Disalin
                        </>
                      ) : (
                        <>
                          <FiCopy />
                          Salin
                        </>
                      )}
                    </button>
                  </div>
                  <p className="mt-2 break-all rounded-lg bg-white p-2.5 font-mono text-[11px] text-slate-600 dark:bg-slate-900 dark:text-slate-300">
                    {qrString}
                  </p>
                </div>
              ) : !deeplinkUrl ? (
                <div className="flex items-start gap-3 rounded-xl bg-blue-50 p-4 text-sm text-blue-800 dark:bg-blue-400/10 dark:text-blue-200">
                  <FiClock className="mt-0.5 shrink-0" />
                  Transaksi sedang diproses. Instruksi pembayaran akan tampil
                  setelah tersedia dari Midtrans.
                </div>
              ) : null}

              {deeplinkUrl && (
                <a
                  href={deeplinkUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 text-sm font-bold text-white shadow-md shadow-emerald-700/20 transition hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500"
                >
                  <FiSmartphone className="h-4 w-4" />
                  Buka Aplikasi {ewalletName}
                  <FiExternalLink className="h-4 w-4" />
                </a>
              )}
            </div>
          )}

          {/* AMOUNT SUMMARY */}
          <dl className="grid grid-cols-2 gap-3">
            <div className="col-span-2 flex items-center justify-between gap-3 rounded-xl bg-emerald-50 p-3.5 dark:bg-emerald-400/10">
              <div>
                <dt className="text-[11px] font-semibold text-emerald-800 dark:text-emerald-300">
                  {donation.status === "success"
                    ? "Total Donasi Dibayar"
                    : "Total yang Harus Dibayar"}
                </dt>
                <dd className="mt-0.5 text-xl font-extrabold text-emerald-900 dark:text-emerald-200">
                  {formatRupiah(totalPayable)}
                </dd>
              </div>
              {isAwaitingPayment && (
                <button
                  type="button"
                  onClick={() => void copyValue("amount", String(totalPayable))}
                  className="inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-lg border border-emerald-200 bg-white px-3 text-xs font-bold text-emerald-800 transition hover:bg-emerald-100/60 dark:border-emerald-800 dark:bg-slate-900 dark:text-emerald-300"
                >
                  {copiedField === "amount" ? (
                    <>
                      <FiCheck />
                      Disalin
                    </>
                  ) : (
                    <>
                      <FiCopy />
                      Salin Nominal
                    </>
                  )}
                </button>
              )}
            </div>

            <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
              <dt className="text-[11px] text-slate-500 dark:text-slate-400">
                Nominal donasi
              </dt>
              <dd className="mt-1 text-sm font-bold text-slate-900 dark:text-white">
                {formatRupiah(donation.amount)}
              </dd>
            </div>
            <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
              <div className="flex items-center justify-between gap-2">
                <dt className="text-[11px] text-slate-500 dark:text-slate-400">
                  Metode pembayaran
                </dt>
                {donation.status !== "success" && onChangePaymentMethod && (
                  <button
                    type="button"
                    onClick={onChangePaymentMethod}
                    className="text-[11px] font-bold text-emerald-700 underline-offset-2 hover:underline dark:text-emerald-300"
                  >
                    Ganti
                  </button>
                )}
              </div>
              <dd className="mt-1 text-sm font-bold text-slate-900 dark:text-white">
                {formatPaymentMethodLabel(donation)}
              </dd>
            </div>

            {typeof donation.amount_uniq === "number" &&
              donation.amount_uniq > 0 && (
                <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                  <dt className="text-[11px] text-slate-500 dark:text-slate-400">
                    Kode unik tagihan
                  </dt>
                  <dd className="mt-1 text-sm font-bold text-slate-900 dark:text-white">
                    {formatRupiah(donation.amount_uniq)}
                  </dd>
                </div>
              )}

            {typeof donation.admin_fee === "number" &&
              donation.admin_fee > 0 && (
                <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                  <dt className="text-[11px] text-slate-500 dark:text-slate-400">
                    Biaya layanan gateway
                  </dt>
                  <dd className="mt-1 text-sm font-bold text-slate-900 dark:text-white">
                    {formatRupiah(donation.admin_fee)}
                  </dd>
                </div>
              )}
          </dl>

          {isAwaitingPayment && (
            <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              Status pembayaran diverifikasi otomatis ke Midtrans. Mohon tunggu
              hingga status berubah menjadi <strong>Berhasil</strong>.
            </p>
          )}

          {/* ACTION BUTTONS */}
          <div className="flex flex-wrap gap-2">
            {donation.status !== "success" && onChangePaymentMethod && (
              <button
                type="button"
                onClick={onChangePaymentMethod}
                className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-emerald-300 bg-emerald-50/80 px-4 text-xs font-bold text-emerald-800 transition hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300 dark:hover:bg-emerald-950/70"
              >
                <FiRepeat className="h-3.5 w-3.5" />
                Ganti Metode Pembayaran
              </button>
            )}

            {isAwaitingPayment && !isSnapMode && paymentUrl && (
              <a
                href={paymentUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-emerald-700 px-4 text-xs font-bold text-white hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500"
              >
                <FiExternalLink />
                Buka halaman pembayaran
              </a>
            )}

            {isAwaitingPayment && (
              <button
                type="button"
                onClick={() => void syncDonationStatus({ force: false })}
                disabled={isCheckingStatus || secondsUntilManualCheck > 0}
                className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-slate-200 px-4 text-xs font-bold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <FiRefreshCw className={isCheckingStatus ? "animate-spin" : ""} />
                {isCheckingStatus
                  ? "Memeriksa status..."
                  : secondsUntilManualCheck > 0
                    ? `Cek lagi (${secondsUntilManualCheck} dtk)`
                    : "Perbarui status"}
              </button>
            )}

            {donation.status === "success" && (
              <button
                type="button"
                onClick={() => window.print()}
                className="print-hide inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-emerald-300 bg-emerald-50 px-4 text-xs font-bold text-emerald-900 transition hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200"
              >
                <FiPrinter aria-hidden="true" className="h-4 w-4" />
                Cetak Bukti
              </button>
            )}

            {!isAwaitingPayment && (
              <button
                type="button"
                onClick={onCreateAnother}
                className="print-hide inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 text-xs font-bold text-white transition hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500"
              >
                Buat Donasi Lagi
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              className="print-hide inline-flex min-h-11 items-center justify-center rounded-xl border border-slate-200 px-4 text-xs font-bold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Tutup
            </button>
          </div>

          {statusCheckError && (
            <p
              role="alert"
              className="rounded-xl bg-rose-50 p-3 text-xs text-rose-700 dark:bg-rose-400/10 dark:text-rose-300"
            >
              {statusCheckError}
            </p>
          )}
        </div>
      </div>
    </AccessibleModal>
  );
};

export default DonationTransactionModal;
