import { useCallback, useEffect, useRef, useState } from "react";
import {
  FiAlertCircle,
  FiArrowLeft,
  FiCheckCircle,
  FiClock,
  FiExternalLink,
  FiHash,
  FiHeart,
  FiHome,
  FiPrinter,
  FiRefreshCw,
  FiX,
} from "react-icons/fi";
import { Link, useSearchParams } from "react-router-dom";
import { useAuth } from "../../../contexts/AuthContext";
import { usePageTitle } from "../../../hooks/usePageTitle";
import {
  fetchDonation,
  fetchDonations,
  getRetryAfterSeconds,
  getZiswafErrorMessage,
  type Donation,
  type DonationStatus,
} from "../../../services/ziswaf";
import { StatusBadge } from "./DonationTransactionModal";
import {
  clearLastDonationOrder,
  formatDateTimeId,
  formatPaymentMethodLabel,
  formatRemainingTime,
  formatRupiah,
  resolveStoredUuid,
} from "./formatters";

const POLL_INTERVAL_MS = 4_000;
const MANUAL_CHECK_COOLDOWN_MS = 3_000;

const mapMidtransQueryStatus = (
  transactionStatus?: string | null,
): DonationStatus => {
  const normalized = transactionStatus?.toLowerCase();
  if (normalized === "settlement" || normalized === "capture") {
    return "success";
  }
  if (normalized === "expire") {
    return "expired";
  }
  if (normalized === "deny" || normalized === "cancel" || normalized === "failure") {
    return "failed";
  }
  return "pending";
};

const FinishPage = () => {
  usePageTitle("Status Pembayaran ZISWAF");
  const [searchParams] = useSearchParams();
  const {
    status: sessionStatus,
    error: sessionError,
    isAuthenticated,
    startSession,
    refreshSession,
  } = useAuth();

  const queryOrderId = searchParams.get("order_id")?.trim() || null;
  const queryUuid = searchParams.get("uuid")?.trim() || null;
  const queryTransactionStatus =
    searchParams.get("transaction_status")?.trim() || null;
  const queryStatusCode = searchParams.get("status_code")?.trim() || null;

  const [donation, setDonation] = useState<Donation | null>(null);
  const [resolvedUuid, setResolvedUuid] = useState<string | null>(null);
  const [isLocating, setIsLocating] = useState(true);
  const [isChecking, setIsChecking] = useState(false);
  const [lookupError, setLookupError] = useState("");
  const [notFoundInSession, setNotFoundInSession] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const [nextAllowedCheckAt, setNextAllowedCheckAt] = useState(0);

  const didStartSession = useRef(false);
  const isCheckingRef = useRef(false);
  const nextAllowedCheckRef = useRef(0);

  useEffect(() => {
    if (didStartSession.current) return;
    didStartSession.current = true;
    void startSession().catch(() => undefined);
  }, [startSession]);

  const syncByUuid = useCallback(
    async (uuid: string, options?: { silent?: boolean; force?: boolean }) => {
      if (isCheckingRef.current) return;
      if (!options?.force && Date.now() < nextAllowedCheckRef.current) return;

      isCheckingRef.current = true;
      if (!options?.silent) {
        setIsChecking(true);
        setLookupError("");
      }

      try {
        const updated = await fetchDonation(uuid, refreshSession);
        const cooldownUntil = Date.now() + MANUAL_CHECK_COOLDOWN_MS;
        nextAllowedCheckRef.current = cooldownUntil;
        setNextAllowedCheckAt(cooldownUntil);
        setDonation(updated);
        if (updated.status === "success") {
          clearLastDonationOrder();
        }
        setNotFoundInSession(false);
        setLookupError("");
      } catch (error) {
        const retryAfter = getRetryAfterSeconds(error);
        if (retryAfter) {
          const backoffUntil = Date.now() + retryAfter * 1000;
          nextAllowedCheckRef.current = backoffUntil;
          setNextAllowedCheckAt(backoffUntil);
        }
        if (!options?.silent || retryAfter) {
          setLookupError(
            retryAfter
              ? `Pengecekan terlalu cepat. Coba lagi dalam ${retryAfter} detik.`
              : getZiswafErrorMessage(error),
          );
        }
      } finally {
        isCheckingRef.current = false;
        setIsChecking(false);
      }
    },
    [refreshSession],
  );

  const locateAndLoadDonation = useCallback(async () => {
    setIsLocating(true);
    setLookupError("");
    setNotFoundInSession(false);

    try {
      // 1. Direct UUID from query string
      if (queryUuid) {
        setResolvedUuid(queryUuid);
        await syncByUuid(queryUuid, { force: true });
        return;
      }

      // 2. Stored mapping from sessionStorage (order_id -> uuid)
      if (queryOrderId) {
        const storedForOrder = resolveStoredUuid(queryOrderId);
        if (storedForOrder) {
          try {
            const candidate = await fetchDonation(
              storedForOrder,
              refreshSession,
            );
            if (!candidate.order_id || candidate.order_id === queryOrderId) {
              setResolvedUuid(candidate.uuid);
              setDonation(candidate);
              return;
            }
          } catch {
            // Fall back to searching session history list
          }
        }
      }

      // 3. Search current browser session's donation history
      const list = await fetchDonations(
        { page: 1, per_page: 50 },
        refreshSession,
      );

      let matched: Donation | undefined;
      if (queryOrderId) {
        matched = list.items.find((item) => item.order_id === queryOrderId);
      } else {
        const lastUuid = resolveStoredUuid(null);
        matched =
          (lastUuid
            ? list.items.find((item) => item.uuid === lastUuid)
            : undefined) ?? list.items[0];
      }

      if (matched) {
        setResolvedUuid(matched.uuid);
        setDonation(matched);
        // Trigger Dual Confirmation check immediately if still pending/processing
        if (matched.status === "pending" || matched.status === "processing") {
          await syncByUuid(matched.uuid, { force: true });
        }
        return;
      }

      setNotFoundInSession(true);
    } catch (error) {
      setLookupError(getZiswafErrorMessage(error));
    } finally {
      setIsLocating(false);
    }
  }, [queryOrderId, queryUuid, refreshSession, syncByUuid]);

  useEffect(() => {
    if (!isAuthenticated) return;
    void locateAndLoadDonation();
  }, [isAuthenticated, locateAndLoadDonation]);

  const isAwaitingPayment =
    donation?.status === "pending" || donation?.status === "processing";

  useEffect(() => {
    if (!isAwaitingPayment) return;
    const tickTimer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(tickTimer);
  }, [isAwaitingPayment]);

  useEffect(() => {
    if (!isAwaitingPayment || !resolvedUuid) return;
    const pollTimer = window.setInterval(() => {
      void syncByUuid(resolvedUuid, { silent: true });
    }, POLL_INTERVAL_MS);
    return () => window.clearInterval(pollTimer);
  }, [isAwaitingPayment, resolvedUuid, syncByUuid]);

  const effectiveStatus: DonationStatus = donation
    ? donation.status
    : mapMidtransQueryStatus(queryTransactionStatus);
  const remainingTime = formatRemainingTime(donation?.expired_at, now);
  const secondsUntilManualCheck = Math.max(
    0,
    Math.ceil((nextAllowedCheckAt - now) / 1000),
  );
  const paymentUrl =
    donation?.payment_url ?? donation?.payment_instructions?.payment_url ?? null;

  return (
    <div className="mx-auto w-full max-w-2xl space-y-6 pb-10">
      <div className="flex items-center justify-between gap-3">
        <Link
          to="/digital-data/ziswaf"
          className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-bold text-slate-700 shadow-xs transition hover:border-emerald-300 hover:text-emerald-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
        >
          <FiArrowLeft />
          Kembali ke ZISWAF
        </Link>
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition hover:text-emerald-700 dark:text-slate-400"
        >
          <FiHome />
          Menu utama
        </Link>
      </div>

      <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-lg shadow-slate-900/5 dark:border-slate-700 dark:bg-slate-900">
        <div className="relative overflow-hidden bg-linear-to-br from-emerald-700 via-teal-700 to-cyan-800 px-6 py-7 text-white sm:px-8">
          <div className="pointer-events-none absolute -right-10 -top-12 h-40 w-40 rounded-full bg-white/10 blur-2xl" />
          <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-emerald-100">
            <FiHeart />
            ZISWAF Digital · Midtrans
          </p>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">
            {isLocating && !donation
              ? "Memverifikasi Pembayaran..."
              : effectiveStatus === "success"
                ? "Terima Kasih atas Donasi Anda"
                : effectiveStatus === "expired"
                  ? "Transaksi Kedaluwarsa"
                  : effectiveStatus === "failed"
                    ? "Pembayaran Tidak Berhasil"
                    : "Menunggu Konfirmasi Pembayaran"}
          </h1>
          {(donation?.order_id || queryOrderId) && (
            <p className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 font-mono text-xs text-emerald-50">
              <FiHash className="h-3 w-3" />
              {donation?.order_id ?? queryOrderId}
            </p>
          )}
        </div>

        <div className="space-y-5 p-6 sm:p-8">
          {sessionError && (
            <div
              role="alert"
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-200"
            >
              <span className="flex items-start gap-2">
                <FiAlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                {sessionError}
              </span>
              <button
                type="button"
                onClick={() => void startSession().catch(() => undefined)}
                className="inline-flex min-h-8 items-center gap-1.5 rounded-lg bg-rose-700 px-3 font-bold text-white"
              >
                <FiRefreshCw />
                Hubungkan ulang
              </button>
            </div>
          )}

          {sessionStatus === "loading" ||
          sessionStatus === "idle" ||
          (isLocating && !donation) ? (
            <div className="flex flex-col items-center justify-center gap-3 py-10 text-center">
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-300">
                <FiRefreshCw className="h-6 w-6 animate-spin" />
              </span>
              <p className="text-sm font-bold text-slate-900 dark:text-white">
                Menyinkronkan status transaksi dengan Midtrans...
              </p>
              <p className="max-w-sm text-xs text-slate-500 dark:text-slate-400">
                Mohon tunggu sebentar, kami sedang memastikan status akhir
                donasi Anda dari server.
              </p>
            </div>
          ) : donation ? (
            <>
              {/* Status banner */}
              <div
                className={`flex flex-col items-center gap-3 rounded-2xl border p-5 text-center ${
                  donation.status === "success"
                    ? "border-emerald-200 bg-emerald-50/70 dark:border-emerald-900/50 dark:bg-emerald-950/25"
                    : donation.status === "failed"
                      ? "border-rose-200 bg-rose-50/70 dark:border-rose-900/50 dark:bg-rose-950/25"
                      : donation.status === "expired"
                        ? "border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800/50"
                        : "border-amber-200 bg-amber-50/70 dark:border-amber-900/50 dark:bg-amber-950/25"
                }`}
              >
                <span
                  className={`flex h-14 w-14 items-center justify-center rounded-full text-white shadow-lg ${
                    donation.status === "success"
                      ? "bg-emerald-500 shadow-emerald-500/25"
                      : donation.status === "failed"
                        ? "bg-rose-500 shadow-rose-500/25"
                        : donation.status === "expired"
                          ? "bg-slate-500 shadow-slate-500/20"
                          : "bg-amber-500 shadow-amber-500/25"
                  }`}
                >
                  {donation.status === "success" ? (
                    <FiCheckCircle className="h-7 w-7" />
                  ) : donation.status === "failed" ? (
                    <FiX className="h-7 w-7" />
                  ) : (
                    <FiClock className="h-7 w-7" />
                  )}
                </span>

                <StatusBadge status={donation.status} />

                <p className="max-w-md text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {donation.status === "success"
                    ? "Jazakumullahu khairan katsiran. Donasi Anda telah tercatat lunas dan diverifikasi oleh sistem."
                    : donation.status === "expired"
                      ? "Batas waktu pembayaran telah berakhir. Anda dapat membuat transaksi donasi baru kapan saja."
                      : donation.status === "failed"
                        ? "Pembayaran dibatalkan atau ditolak oleh penyedia pembayaran. Silakan coba kembali."
                        : "Status akan otomatis diperbarui setiap 4 detik setelah pembayaran Anda diterima oleh Midtrans."}
                </p>

                {isAwaitingPayment && remainingTime && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 font-mono text-xs font-bold text-amber-800 shadow-xs dark:bg-slate-900 dark:text-amber-200">
                    <FiClock className="h-3.5 w-3.5" />
                    Batas bayar: {remainingTime}
                  </span>
                )}
              </div>

              {/* Detail bukti donasi */}
              <dl className="grid grid-cols-2 gap-3">
                <div className="col-span-2 rounded-2xl bg-emerald-50 p-4 dark:bg-emerald-400/10">
                  <dt className="text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                    {donation.status === "success"
                      ? "Total Donasi Diterima"
                      : "Total Tagihan"}
                  </dt>
                  <dd className="mt-1 text-2xl font-extrabold text-emerald-900 dark:text-emerald-200">
                    {formatRupiah(donation.total_amount ?? donation.amount)}
                  </dd>
                </div>

                <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                  <dt className="text-[11px] text-slate-500 dark:text-slate-400">
                    Kategori
                  </dt>
                  <dd className="mt-1 text-sm font-bold capitalize text-slate-900 dark:text-white">
                    {donation.donation_type}
                  </dd>
                </div>

                <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                  <dt className="text-[11px] text-slate-500 dark:text-slate-400">
                    Metode Pembayaran
                  </dt>
                  <dd className="mt-1 text-sm font-bold text-slate-900 dark:text-white">
                    {formatPaymentMethodLabel(donation)}
                  </dd>
                </div>

                <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                  <dt className="text-[11px] text-slate-500 dark:text-slate-400">
                    Donatur
                  </dt>
                  <dd className="mt-1 truncate text-sm font-bold text-slate-900 dark:text-white">
                    {donation.donor_name || "Hamba Allah"}
                  </dd>
                </div>

                <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                  <dt className="text-[11px] text-slate-500 dark:text-slate-400">
                    {donation.paid_at ? "Waktu Lunas" : "Waktu Dibuat"}
                  </dt>
                  <dd className="mt-1 text-sm font-bold text-slate-900 dark:text-white">
                    {formatDateTimeId(donation.paid_at ?? donation.created_at)}
                  </dd>
                </div>
              </dl>

              {/* Actions */}
              <div className="flex flex-wrap gap-2.5 pt-1">
                {isAwaitingPayment && resolvedUuid && (
                  <button
                    type="button"
                    disabled={isChecking || secondsUntilManualCheck > 0}
                    onClick={() =>
                      void syncByUuid(resolvedUuid, { force: false })
                    }
                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 text-xs font-bold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    <FiRefreshCw className={isChecking ? "animate-spin" : ""} />
                    {isChecking
                      ? "Memeriksa status..."
                      : secondsUntilManualCheck > 0
                        ? `Cek lagi (${secondsUntilManualCheck} dtk)`
                        : "Perbarui status"}
                  </button>
                )}

                {isAwaitingPayment && paymentUrl && (
                  <a
                    href={paymentUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-emerald-300 bg-emerald-50 px-4 text-xs font-bold text-emerald-800 transition hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-300"
                  >
                    <FiExternalLink />
                    Lanjutkan di Midtrans
                  </a>
                )}

                {donation.status === "success" && (
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="print-hide inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-emerald-300 bg-emerald-50 px-4 text-xs font-bold text-emerald-900 transition hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200"
                  >
                    <FiPrinter aria-hidden="true" className="h-4 w-4" />
                    Cetak Bukti Donasi
                  </button>
                )}

                <Link
                  to="/digital-data/ziswaf"
                  className="print-hide inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 text-xs font-bold text-white shadow-md shadow-emerald-700/15 transition hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500"
                >
                  <FiHeart />
                  {donation.status === "success"
                    ? "Donasi Lagi"
                    : "Kembali ke Halaman ZISWAF"}
                </Link>
              </div>
            </>
          ) : (
            /* Fallback when finish URL is opened without matching session record */
            <div className="space-y-4 text-center">
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-700 dark:bg-slate-800/50">
                <div className="flex justify-center">
                  <StatusBadge status={effectiveStatus} />
                </div>
                <p className="mt-3 text-sm font-bold text-slate-900 dark:text-white">
                  {notFoundInSession
                    ? "Transaksi tidak ditemukan pada sesi browser ini"
                    : "Belum dapat memuat detail transaksi"}
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {queryOrderId
                    ? `Order ID ${queryOrderId} tercatat dari redirect Midtrans${
                        queryTransactionStatus
                          ? ` (status: ${queryTransactionStatus}${queryStatusCode ? `, kode ${queryStatusCode}` : ""})`
                          : ""
                      }. Untuk keamanan privasi, bukti lengkap hanya dapat diakses dari sesi browser yang membuat transaksi.`
                    : "Silakan buka halaman ZISWAF untuk membuat donasi atau melihat riwayat pada sesi aktif."}
                </p>
              </div>

              <div className="flex flex-wrap justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() => void locateAndLoadDonation()}
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 text-xs font-bold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <FiRefreshCw />
                  Coba Muat Ulang
                </button>
                <Link
                  to="/digital-data/ziswaf"
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 text-xs font-bold text-white transition hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500"
                >
                  <FiHeart />
                  Buka ZISWAF Digital
                </Link>
              </div>
            </div>
          )}

          {lookupError && (
            <p
              role="alert"
              className="flex items-start gap-2 rounded-xl bg-rose-50 p-3 text-xs text-rose-700 dark:bg-rose-400/10 dark:text-rose-300"
            >
              <FiAlertCircle className="mt-0.5 shrink-0" />
              {lookupError}
            </p>
          )}
        </div>
      </section>
    </div>
  );
};

export default FinishPage;
