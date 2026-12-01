import type { Donation } from "../../../services/ziswaf";

export const QRIS_MAX_AMOUNT = 10_000_000;

export const formatNumberId = (value: number | undefined | null) =>
  new Intl.NumberFormat("id-ID", {
    maximumFractionDigits: 0,
  }).format(value ?? 0);

export const formatRupiah = (value: number | undefined | null) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value ?? 0);

export const formatDateTimeId = (value?: string | null) => {
  if (!value) return "-";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(parsed);
};

export const formatPaymentMethodLabel = (donation: Donation) => {
  const mode = donation.mode?.toLowerCase();
  const metode = donation.metode?.toLowerCase();
  const bank = (
    donation.payment_instructions?.bank ?? donation.bank
  )?.toUpperCase();
  const ewallet = donation.ewallet_provider?.toLowerCase();

  if (mode === "snap" || metode === "snap") {
    return "Midtrans Snap";
  }
  if (metode === "qris") {
    return "QRIS (Midtrans)";
  }
  if (metode === "va") {
    return bank ? `Virtual Account ${bank}` : "Virtual Account";
  }
  if (metode === "ewallet") {
    if (ewallet === "gopay") return "GoPay";
    if (ewallet === "shopeepay") return "ShopeePay";
    return "E-Wallet";
  }
  if (donation.payment_type) {
    return donation.payment_type.replace(/_/g, " ").toUpperCase();
  }
  return "Midtrans";
};

export const formatRemainingTime = (
  expiredAt: string | null | undefined,
  now: number,
) => {
  if (!expiredAt) return null;
  const target = new Date(expiredAt).getTime();
  if (Number.isNaN(target)) return null;
  const diffSeconds = Math.max(0, Math.floor((target - now) / 1000));
  if (diffSeconds === 0) return "00:00";
  const hours = Math.floor(diffSeconds / 3600);
  const minutes = Math.floor((diffSeconds % 3600) / 60);
  const seconds = diffSeconds % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  return hours > 0
    ? `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`
    : `${pad(minutes)}:${pad(seconds)}`;
};

const ORDER_UUID_STORAGE_KEY = "ziswaf_order_uuid_map";
const LAST_DONATION_STORAGE_KEY = "ziswaf_last_donation_uuid";

export const rememberDonationOrder = (donation: Donation) => {
  try {
    sessionStorage.setItem(LAST_DONATION_STORAGE_KEY, donation.uuid);
    if (!donation.order_id) return;
    const raw = sessionStorage.getItem(ORDER_UUID_STORAGE_KEY);
    const parsed: Record<string, string> = raw ? JSON.parse(raw) : {};
    parsed[donation.order_id] = donation.uuid;
    const entries = Object.entries(parsed).slice(-30);
    sessionStorage.setItem(
      ORDER_UUID_STORAGE_KEY,
      JSON.stringify(Object.fromEntries(entries)),
    );
  } catch {
    // sessionStorage might be unavailable in strict private mode
  }
};

export const resolveStoredUuid = (orderId?: string | null): string | null => {
  try {
    if (orderId) {
      const raw = sessionStorage.getItem(ORDER_UUID_STORAGE_KEY);
      if (raw) {
        const parsed: Record<string, string> = JSON.parse(raw);
        if (parsed[orderId]) return parsed[orderId];
      }
    }
    return sessionStorage.getItem(LAST_DONATION_STORAGE_KEY);
  } catch {
    return null;
  }
};

export const clearLastDonationOrder = () => {
  try {
    sessionStorage.removeItem(LAST_DONATION_STORAGE_KEY);
  } catch {
    // ignore storage errors
  }
};
