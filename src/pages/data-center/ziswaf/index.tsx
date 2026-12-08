import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import {
  FiAlertCircle,
  FiArrowLeft,
  FiArrowRight,
  FiCheckCircle,
  FiCreditCard,
  FiGift,
  FiHeart,
  FiLogOut,
  FiMail,
  FiRefreshCw,
  FiShield,
  FiUser,
} from "react-icons/fi";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../../../contexts/AuthContext";
import {
  createDonation,
  getZiswafErrorMessage,
  getZiswafStatusCode,
  type Donation,
  type DonationType,
  type EwalletProvider,
  type PaymentMethod,
  type PaymentMode,
  type VaBank,
} from "../../../services/ziswaf";
import DonationTransactionModal from "./DonationTransactionModal";
import PaymentMethodModal from "./PaymentMethodModal";
import Breadcrumb from "../../../components/ui/Breadcrumb";
import { usePageTitle } from "../../../hooks/usePageTitle";
import {
  QRIS_MAX_AMOUNT,
  clearLastDonationOrder,
  formatNumberId,
  formatRupiah,
  rememberDonationOrder,
} from "./formatters";

const donationTypes: Array<{
  value: DonationType;
  title: string;
  description: string;
}> = [
  {
    value: "sodakoh",
    title: "Sodakoh",
    description: "Raih pahala melalui sodakoh online kapan saja",
  },
  {
    value: "infaq",
    title: "Infaq",
    description: "Salurkan infaq terbaik untuk program kebaikan",
  },
  {
    value: "zakat",
    title: "Zakat",
    description: "Tunaikan kewajiban zakat dengan mudah & amanah",
  },
  {
    value: "wakaf",
    title: "Wakaf",
    description: "Amal jariyah yang pahalanya terus mengalir",
  },
];

const donationPresets = [
  10_000, 20_000, 50_000, 75_000, 100_000, 200_000, 250_000, 500_000,
];

const Panel = ({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) => (
  <section
    className={`rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900 ${className}`}
  >
    {children}
  </section>
);

const ZiswafPage = () => {
  usePageTitle("ZISWAF Digital");
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const {
    user,
    status: sessionStatus,
    error: sessionError,
    isAuthenticated,
    startSession,
    refreshSession,
    logout,
  } = useAuth();
  const didStartSession = useRef(false);

  // If Midtrans redirects to /digital-data/ziswaf?order_id=..., forward to /digital-data/ziswaf/finish
  useEffect(() => {
    if (
      searchParams.has("order_id") ||
      searchParams.has("transaction_status")
    ) {
      const qs = searchParams.toString();
      navigate(`/digital-data/ziswaf/finish${qs ? `?${qs}` : ""}`, {
        replace: true,
      });
    }
  }, [navigate, searchParams]);

  // Form state
  const [donationType, setDonationType] = useState<DonationType | null>(null);
  const [amount, setAmount] = useState("0");
  const [donorName, setDonorName] = useState("");
  const [donorEmail, setDonorEmail] = useState("");
  const [formError, setFormError] = useState("");

  // Payment method modal state
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [paymentMode, setPaymentMode] = useState<PaymentMode>("snap");
  const [coreMethod, setCoreMethod] =
    useState<Exclude<PaymentMethod, "snap">>("qris");
  const [vaBank, setVaBank] = useState<VaBank>("bca");
  const [ewalletProvider, setEwalletProvider] =
    useState<EwalletProvider>("gopay");

  // Submission & transaction modal state
  const [paymentError, setPaymentError] = useState("");
  const [isCreatingDonation, setIsCreatingDonation] = useState(false);
  const [requestAttempt, setRequestAttempt] = useState<{
    id: string;
    fingerprint: string;
  } | null>(null);
  const [selectedDonation, setSelectedDonation] = useState<Donation | null>(
    null,
  );
  const [shouldAutoLaunchSnap, setShouldAutoLaunchSnap] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  useEffect(() => {
    if (didStartSession.current) return;
    didStartSession.current = true;
    void startSession().catch(() => undefined);
  }, [startSession]);

  const effectiveMethod: PaymentMethod =
    paymentMode === "snap" ? "snap" : coreMethod;

  const resetFormState = useCallback(() => {
    setDonationType(null);
    setAmount("0");
    setDonorName("");
    setDonorEmail("");
    setFormError("");
    setPaymentMode("snap");
    setCoreMethod("qris");
    setVaBank("bca");
    setEwalletProvider("gopay");
    setPaymentError("");
    setRequestAttempt(null);
    clearLastDonationOrder();
  }, []);

  const handleOpenPaymentModal = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isAuthenticated) return;

    if (!donationType) {
      setFormError("Silakan pilih kategori ZISWAF terlebih dahulu.");
      return;
    }

    const numericAmount = Number(amount);
    if (
      !Number.isInteger(numericAmount) ||
      numericAmount < 1000 ||
      numericAmount > 50_000_000
    ) {
      setFormError(
        "Masukkan nominal bulat minimal IDR 1.000 dan maksimal IDR 50.000.000.",
      );
      return;
    }

    const trimmedEmail = donorEmail.trim();
    if (trimmedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setFormError("Format email donatur tidak valid.");
      return;
    }

    if (!globalThis.crypto?.randomUUID) {
      setFormError(
        "Browser ini tidak mendukung pembuatan ID transaksi yang aman.",
      );
      return;
    }

    setFormError("");
    setPaymentError("");
    if (numericAmount > QRIS_MAX_AMOUNT && coreMethod === "qris") {
      setCoreMethod("va");
    }
    setIsPaymentModalOpen(true);
  };

  const handleConfirmPayment = async () => {
    if (!isAuthenticated || isCreatingDonation || !donationType) return;

    const numericAmount = Number(amount);
    const trimmedName = donorName.trim();
    const trimmedEmail = donorEmail.trim();

    if (
      paymentMode === "core_api" &&
      coreMethod === "qris" &&
      numericAmount > QRIS_MAX_AMOUNT
    ) {
      setPaymentError(
        "QRIS tidak tersedia untuk nominal di atas IDR 10.000.000. Silakan pilih Virtual Account atau Midtrans Snap.",
      );
      return;
    }

    setPaymentError("");
    setIsCreatingDonation(true);

    const fingerprint = JSON.stringify({
      donation_type: donationType,
      amount: numericAmount,
      mode: paymentMode,
      metode: effectiveMethod,
      bank: paymentMode === "core_api" && coreMethod === "va" ? vaBank : null,
      ewallet_provider:
        paymentMode === "core_api" && coreMethod === "ewallet"
          ? ewalletProvider
          : null,
      donor_name: trimmedName || null,
      donor_email: trimmedEmail || null,
    });

    const attempt =
      requestAttempt?.fingerprint === fingerprint
        ? requestAttempt
        : {
            id: crypto.randomUUID(),
            fingerprint,
          };
    setRequestAttempt(attempt);

    try {
      const response = await createDonation({
        request_id: attempt.id,
        donation_type: donationType,
        amount: numericAmount,
        mode: paymentMode,
        metode: effectiveMethod,
        ...(paymentMode === "core_api" && coreMethod === "va"
          ? { bank: vaBank }
          : {}),
        ...(paymentMode === "core_api" && coreMethod === "ewallet"
          ? { ewallet_provider: ewalletProvider }
          : {}),
        ...(trimmedName ? { donor_name: trimmedName } : {}),
        ...(trimmedEmail ? { donor_email: trimmedEmail } : {}),
      });

      if (!response.success || !response.data) {
        throw new Error(response.message || "Transaksi donasi gagal dibuat.");
      }

      const createdDonation = response.data;
      rememberDonationOrder(createdDonation);
      setIsPaymentModalOpen(false);
      setSelectedDonation(createdDonation);
      setShouldAutoLaunchSnap(
        paymentMode === "snap" && Boolean(createdDonation.snap_token),
      );
      setRequestAttempt(null);
      if (createdDonation.status === "success") {
        resetFormState();
      }
    } catch (error) {
      const status = getZiswafStatusCode(error);
      if (status === 401) {
        setPaymentError(
          "Sesi tidak valid. Pembayaran tidak diulang otomatis. Mulai sesi baru sebelum mencoba kembali.",
        );
      } else if (status === 409) {
        setPaymentError(
          "ID percobaan pembayaran bentrok dengan sesi lain. Pastikan transaksi sebelumnya tidak sedang dibuat sebelum mencoba pembayaran baru.",
        );
      } else if (status === 422) {
        setPaymentError(getZiswafErrorMessage(error));
      } else if (status === 502 || status === 503) {
        setPaymentError(
          `Layanan pembayaran Midtrans sedang bermasalah. Jika hasil belum pasti, klik tombol bayar lagi dengan data sama agar ID transaksi tetap idempoten. ${getZiswafErrorMessage(error)}`,
        );
      } else {
        setPaymentError(getZiswafErrorMessage(error));
      }
    } finally {
      setIsCreatingDonation(false);
    }
  };

  const handleDonationUpdated = useCallback(
    (updated: Donation) => {
      setSelectedDonation((current) =>
        current && current.uuid === updated.uuid
          ? {
              ...current,
              ...updated,
              snap_token: updated.snap_token ?? current.snap_token,
              client_key: updated.client_key ?? current.client_key,
              is_production: updated.is_production ?? current.is_production,
              payment_url: updated.payment_url ?? current.payment_url,
              qr_url: updated.qr_url ?? current.qr_url,
              qris_image: updated.qris_image ?? current.qris_image,
              payment_instructions:
                updated.payment_instructions ?? current.payment_instructions,
            }
          : current,
      );
      if (updated.status === "success") {
        resetFormState();
      }
    },
    [resetFormState],
  );

  const handleCloseTransactionModal = useCallback(() => {
    setSelectedDonation(null);
    setShouldAutoLaunchSnap(false);
  }, []);

  const handleChangePaymentMethod = useCallback(() => {
    setSelectedDonation(null);
    setShouldAutoLaunchSnap(false);
    setPaymentError("");
    setRequestAttempt(null);
    if (Number(amount) > QRIS_MAX_AMOUNT && coreMethod === "qris") {
      setCoreMethod("va");
    }
    setIsPaymentModalOpen(true);
  }, [amount, coreMethod]);

  const handleCreateAnother = useCallback(() => {
    setSelectedDonation(null);
    setShouldAutoLaunchSnap(false);
    resetFormState();
  }, [resetFormState]);

  const handleLogout = async () => {
    setLogoutError("");
    try {
      await logout();
      setIsPaymentModalOpen(false);
      setSelectedDonation(null);
      setShouldAutoLaunchSnap(false);
      setRequestAttempt(null);
    } catch (error) {
      setLogoutError(getZiswafErrorMessage(error));
    }
  };

  const sessionIsLoading =
    sessionStatus === "idle" || sessionStatus === "loading";

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 pb-8">
      <Breadcrumb
        items={[{ label: "Beranda", to: "/" }, { label: "ZISWAF Digital" }]}
      />
      <section className="relative overflow-hidden rounded-3xl bg-linear-to-br from-emerald-700 via-teal-700 to-cyan-800 p-5 text-white shadow-xl shadow-emerald-950/10 sm:p-8 lg:p-10">
        <div className="pointer-events-none absolute -right-14 -top-20 h-64 w-64 rounded-full bg-white/10 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-28 left-1/3 h-64 w-64 rounded-full bg-cyan-300/10 blur-3xl" />
        <div className="absolute right-0 top-0 h-full w-2/5 bg-linear-to-l from-white/5 to-transparent" />
        <div className="relative grid gap-6 lg:grid-cols-[1fr_280px] lg:items-end">
          <div className="max-w-2xl">
            <Link
              to="/"
              className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white/90 backdrop-blur-sm transition hover:-translate-x-0.5 hover:bg-white/20"
            >
              <FiArrowLeft />
              Menu utama
            </Link>
            <p className="mt-5 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-emerald-100">
              <FiHeart />
              SIPANDA · Layanan sosial
            </p>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl">
              ZISWAF Digital
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-emerald-50 sm:text-base">
              &ldquo;Orang-orang yang menginfakkan hartanya malam dan siang hari
              secara sembunyi-sembunyi maupun terang-terangan, mereka mendapat
              pahala di sisi Tuhannya.&rdquo; QS. Al-Baqarah ayat 274
            </p>
          </div>
          <div className="hidden rounded-2xl border border-white/20 bg-white/10 p-4 backdrop-blur-md lg:block">
            <div className="flex items-center justify-between">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15 text-emerald-100">
                <FiGift className="h-5 w-5" />
              </span>
              <span className="rounded-full bg-emerald-300/20 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-100">
                Midtrans Aktif
              </span>
            </div>
            <p className="mt-4 text-lg font-extrabold">Berbagi Lebih Mudah</p>
            <p className="mt-1 text-xs leading-relaxed text-emerald-50/85">
              Dukung QRIS, Virtual Account, GoPay, ShopeePay, hingga Midtrans
              Snap dengan konfirmasi status otomatis.
            </p>
          </div>
        </div>
      </section>

      <div className="mx-auto w-full space-y-5">
        <div hidden>
          <Panel className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
            <div className="flex min-w-0 items-center gap-3">
              <span
                className={`relative flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl transition ${
                  isAuthenticated
                    ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-400/10 dark:text-emerald-300"
                    : sessionStatus === "error"
                      ? "bg-rose-50 text-rose-700 dark:bg-rose-400/10 dark:text-rose-300"
                      : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                }`}
              >
                {isAuthenticated && (
                  <span className="absolute -right-1 -top-1 h-3 w-3 rounded-full border-2 border-white bg-emerald-500 shadow-sm dark:border-slate-900" />
                )}
                {sessionIsLoading ? (
                  <FiRefreshCw className="animate-spin" />
                ) : isAuthenticated ? (
                  <FiCheckCircle />
                ) : (
                  <FiAlertCircle />
                )}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-slate-900 dark:text-white">
                  {sessionIsLoading
                    ? "Menghubungkan sesi pembayaran…"
                    : isAuthenticated
                      ? `Halo, ${user?.nama_lengkap || "Donatur"}`
                      : "Sesi pembayaran belum tersedia"}
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  {sessionIsLoading
                    ? "Backend sedang menyiapkan sesi aman."
                    : isAuthenticated
                      ? `Sesi aman aktif${user?.nm_role ? ` · ${user.nm_role}` : ""}. Siap menerima donasi.`
                      : "Pastikan endpoint sesi ZISWAF di backend sudah aktif."}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {!isAuthenticated && sessionStatus === "error" && (
                <button
                  type="button"
                  onClick={() => void startSession().catch(() => undefined)}
                  className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-emerald-700 px-3 text-xs font-bold text-white hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500"
                >
                  <FiRefreshCw />
                  Coba lagi
                </button>
              )}
              {isAuthenticated && (
                <button
                  type="button"
                  onClick={() => void handleLogout()}
                  className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-slate-200 px-3 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <FiLogOut />
                  Akhiri sesi
                </button>
              )}
            </div>
          </Panel>
        </div>

        {(sessionError || logoutError) && (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-800 dark:border-rose-900/70 dark:bg-rose-950/30 dark:text-rose-200"
          >
            <span className="flex items-start gap-2">
              <FiAlertCircle className="mt-0.5 shrink-0" />
              {logoutError || sessionError}
            </span>
            {!isAuthenticated && (
              <button
                type="button"
                onClick={() => void startSession().catch(() => undefined)}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-rose-700 px-3 text-xs font-bold text-white transition hover:bg-rose-800"
              >
                <FiRefreshCw />
                Hubungkan ulang
              </button>
            )}
          </div>
        )}

        <Panel className="overflow-hidden">
          <div className="border-b border-slate-200 p-5 dark:border-slate-700 sm:p-6">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 dark:bg-emerald-400/10 dark:text-emerald-300">
                <FiHeart className="h-5 w-5" />
              </span>
              <div>
                <h2 className="font-extrabold text-slate-900 dark:text-white">
                  Buat donasi ZISWAF
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Pilih kategori & nominal, lalu pilih metode pembayaran Midtrans
                </p>
              </div>
            </div>
          </div>

          <form
            onSubmit={handleOpenPaymentModal}
            className="grid gap-6 p-5 sm:p-6 lg:grid-cols-[minmax(0,1fr)_320px]"
          >
            <div className="space-y-6">
              {/* STEP 1: KATEGORI */}
              <fieldset>
                <legend className="mb-3 text-sm font-extrabold text-slate-800 dark:text-slate-100">
                  1. Pilih Kategori ZISWAF
                </legend>
                <div className="grid grid-cols-2 gap-2.5">
                  {donationTypes.map((item) => {
                    const isSelected = donationType === item.value;
                    return (
                      <button
                        key={item.value}
                        type="button"
                        onClick={() => {
                          setDonationType(item.value);
                          setFormError("");
                        }}
                        aria-pressed={isSelected}
                        className={`group min-h-19 rounded-2xl border p-3.5 text-left transition-all ${
                          isSelected
                            ? "border-emerald-500 bg-linear-to-br from-emerald-50 to-teal-50 shadow-md shadow-emerald-500/10 ring-2 ring-emerald-500/10 dark:border-emerald-500 dark:from-emerald-400/10 dark:to-teal-400/5"
                            : "border-slate-200 hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-sm dark:border-slate-700 dark:hover:border-emerald-700"
                        }`}
                      >
                        <span className="flex items-center justify-between gap-2">
                          <span className="text-sm font-extrabold text-slate-900 dark:text-white">
                            {item.title}
                          </span>
                          {isSelected && (
                            <FiCheckCircle className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-300" />
                          )}
                        </span>
                        <span className="mt-1 block text-[11px] leading-snug text-slate-500 dark:text-slate-400">
                          {item.description}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              {/* STEP 2: NOMINAL */}
              <fieldset className="space-y-3">
                <legend className="mb-1 text-sm font-extrabold text-slate-800 dark:text-slate-100">
                  2. Pilih Nominal
                </legend>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {donationPresets.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => {
                        setAmount(String(preset));
                        setFormError("");
                      }}
                      aria-pressed={Number(amount) === preset}
                      className={`min-h-11 rounded-xl border px-2 text-xs font-bold transition-all ${
                        Number(amount) === preset
                          ? "-translate-y-px border-emerald-600 bg-emerald-600 text-white shadow-md shadow-emerald-600/20"
                          : "border-slate-200 text-slate-700 hover:-translate-y-px hover:border-emerald-300 hover:bg-emerald-50/60 dark:border-slate-700 dark:text-slate-200 dark:hover:border-emerald-700 dark:hover:bg-emerald-400/5"
                      }`}
                    >
                      {formatRupiah(preset)}
                    </button>
                  ))}
                </div>

                <label className="block space-y-2 rounded-2xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-700 dark:bg-slate-800/40">
                  <span className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
                    <span>Geser untuk mengubah nominal</span>
                    <output className="font-extrabold text-emerald-700 dark:text-emerald-300">
                      {formatRupiah(Number(amount))}
                    </output>
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={500000}
                    step={1000}
                    value={Math.min(
                      500000,
                      Math.max(0, Number(amount) || 0),
                    )}
                    onChange={(event) => {
                      setAmount(event.target.value);
                      setFormError("");
                    }}
                    aria-label="Atur nominal donasi dalam kelipatan seribu rupiah"
                    className="h-2 w-full cursor-pointer accent-emerald-600"
                  />
                  <span className="flex justify-between text-[10px] text-slate-500 dark:text-slate-400">
                    <span>IDR 0</span>
                    <span>Kelipatan IDR 1.000</span>
                    <span>IDR 500.000</span>
                  </span>
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                    Atau masukkan nominal sendiri
                  </span>
                  <span className="flex min-h-12 items-center overflow-hidden rounded-xl border border-slate-300 transition focus-within:border-emerald-500 focus-within:ring-4 focus-within:ring-emerald-500/10 dark:border-slate-700">
                    <span className="border-r border-slate-200 bg-slate-50 px-3.5 py-3 text-xs font-extrabold tracking-wider text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                      IDR
                    </span>
                    <input
                      required
                      type="text"
                      inputMode="numeric"
                      autoComplete="off"
                      placeholder="0"
                      value={amount !== "" ? formatNumberId(Number(amount)) : ""}
                      onChange={(event) => {
                        const digitsOnly = event.target.value
                          .replace(/\D/g, "")
                          .slice(0, 12);
                        setAmount(digitsOnly ? String(Number(digitsOnly)) : "0");
                        setFormError("");
                      }}
                      onBlur={() => {
                        if (amount === "") setAmount("0");
                      }}
                      className="min-w-0 flex-1 bg-transparent px-3 py-3 text-sm font-extrabold text-slate-900 outline-none placeholder:font-normal placeholder:text-slate-400 dark:text-white"
                      aria-label="Nominal donasi khusus dalam IDR"
                    />
                  </span>
                  {Number(amount) > QRIS_MAX_AMOUNT && (
                    <span className="flex items-start gap-1.5 text-[11px] font-medium text-amber-700 dark:text-amber-300">
                      <FiAlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                      Nominal di atas IDR 10.000.000 tidak dapat menggunakan
                      QRIS. Silakan gunakan Virtual Account, E-Wallet, atau
                      Midtrans Snap.
                    </span>
                  )}
                </label>
              </fieldset>

              {/* STEP 3: DATA DONATUR (OPSIONAL) */}
              <fieldset className="space-y-3">
                <legend className="mb-1 text-sm font-extrabold text-slate-800 dark:text-slate-100">
                  3. Data Donatur{" "}
                  <span className="text-xs font-normal text-slate-400">
                    (Opsional)
                  </span>
                </legend>
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="block space-y-1">
                    <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                      Nama Donatur
                    </span>
                    <span className="flex min-h-11 items-center gap-2 rounded-xl border border-slate-300 px-3 transition focus-within:border-emerald-500 focus-within:ring-4 focus-within:ring-emerald-500/10 dark:border-slate-700">
                      <FiUser className="h-4 w-4 shrink-0 text-slate-400" />
                      <input
                        type="text"
                        maxLength={100}
                        placeholder="Hamba Allah"
                        value={donorName}
                        onChange={(event) => setDonorName(event.target.value)}
                        className="min-w-0 flex-1 bg-transparent py-2.5 text-sm text-slate-900 outline-none placeholder:text-slate-400 dark:text-white"
                      />
                    </span>
                  </label>

                  <label className="block space-y-1">
                    <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                      Email (untuk bukti transaksi)
                    </span>
                    <span className="flex min-h-11 items-center gap-2 rounded-xl border border-slate-300 px-3 transition focus-within:border-emerald-500 focus-within:ring-4 focus-within:ring-emerald-500/10 dark:border-slate-700">
                      <FiMail className="h-4 w-4 shrink-0 text-slate-400" />
                      <input
                        type="email"
                        maxLength={120}
                        placeholder="donatur@example.com"
                        value={donorEmail}
                        onChange={(event) => setDonorEmail(event.target.value)}
                        className="min-w-0 flex-1 bg-transparent py-2.5 text-sm text-slate-900 outline-none placeholder:text-slate-400 dark:text-white"
                      />
                    </span>
                  </label>
                </div>
              </fieldset>
            </div>

            {/* RINGKASAN DONASI */}
            <aside className="flex flex-col rounded-2xl border border-emerald-100 bg-linear-to-b from-emerald-50/90 to-white p-4 dark:border-emerald-900/50 dark:from-emerald-950/30 dark:to-slate-900 lg:sticky lg:top-24 lg:self-start">
              <p className="text-xs font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                Ringkasan donasi
              </p>
              <div className="mt-4 flex items-center gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white">
                  <FiHeart />
                </span>
                <div className="min-w-0">
                  <p
                    className={`text-sm font-extrabold ${
                      donationType
                        ? "capitalize text-slate-900 dark:text-white"
                        : "text-slate-400 dark:text-slate-500"
                    }`}
                  >
                    {donationType ?? "Belum pilih kategori"}
                  </p>
                  <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                    {donorName.trim() || "Hamba Allah"}
                  </p>
                </div>
              </div>

              <div className="my-4 h-px bg-emerald-100 dark:bg-emerald-900/50" />

              <div className="flex items-end justify-between gap-3">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Nominal donasi
                </span>
                <strong className="text-xl font-extrabold text-emerald-800 dark:text-emerald-200">
                  {formatRupiah(Number(amount))}
                </strong>
              </div>

              <div className="mt-3 flex items-start gap-2 rounded-xl bg-white/70 p-3 text-[11px] leading-relaxed text-slate-600 dark:bg-slate-800/70 dark:text-slate-300">
                <FiShield className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                Pilih metode pembayaran (Snap, QRIS, Virtual Account, atau
                E-Wallet) di langkah berikutnya.
              </div>

              {formError && (
                <p
                  role="alert"
                  className="mt-3 flex items-start gap-2 rounded-xl bg-rose-50 p-3 text-xs text-rose-700 dark:bg-rose-400/10 dark:text-rose-300"
                >
                  <FiAlertCircle className="mt-0.5 shrink-0" />
                  {formError}
                </p>
              )}

              <button
                type="submit"
                disabled={!isAuthenticated}
                className="mt-4 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 text-sm font-bold text-white shadow-lg shadow-emerald-700/15 transition hover:-translate-y-px hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-emerald-600 dark:hover:bg-emerald-500"
              >
                {sessionIsLoading ? (
                  <FiRefreshCw className="animate-spin" />
                ) : (
                  <FiCreditCard />
                )}
                {sessionIsLoading
                  ? "Menyiapkan sesi..."
                  : isAuthenticated
                    ? "Lanjutkan Pembayaran"
                    : "Pembayaran Belum Tersedia"}
                {isAuthenticated && <FiArrowRight className="h-4 w-4" />}
              </button>
            </aside>
          </form>
        </Panel>
      </div>

      {isPaymentModalOpen && donationType && (
        <PaymentMethodModal
          donationType={donationType}
          amount={Number(amount)}
          donorName={donorName.trim()}
          paymentMode={paymentMode}
          coreMethod={coreMethod}
          vaBank={vaBank}
          ewalletProvider={ewalletProvider}
          isSubmitting={isCreatingDonation}
          error={paymentError}
          onPaymentModeChange={setPaymentMode}
          onCoreMethodChange={setCoreMethod}
          onVaBankChange={setVaBank}
          onEwalletProviderChange={setEwalletProvider}
          onConfirm={() => void handleConfirmPayment()}
          onClose={() => {
            if (!isCreatingDonation) setIsPaymentModalOpen(false);
          }}
        />
      )}

      {selectedDonation && (
        <DonationTransactionModal
          donation={selectedDonation}
          autoLaunchSnap={shouldAutoLaunchSnap}
          refreshSession={refreshSession}
          onDonationUpdated={handleDonationUpdated}
          onChangePaymentMethod={handleChangePaymentMethod}
          onClose={handleCloseTransactionModal}
          onCreateAnother={handleCreateAnother}
        />
      )}
    </div>
  );
};

export default ZiswafPage;
