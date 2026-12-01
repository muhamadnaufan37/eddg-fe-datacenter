import axios from "axios";
import type { AxiosResponse } from "axios";

const configuredApiUrl =
  import.meta.env.VITE_PUBLIC_REACT_APP_BASE_URL_API?.replace(/\/+$/, "") ?? "";
const apiBaseUrl = /\/api\/v1$/i.test(configuredApiUrl)
  ? configuredApiUrl
  : `${configuredApiUrl}/api/v1`;

export const ziswafApi = axios.create({
  baseURL: apiBaseUrl,
  withCredentials: true,
  headers: {
    Accept: "application/json",
    "Content-Type": "application/json",
  },
});

export type DonationType = "zakat" | "infaq" | "sodakoh" | "wakaf";
export type PaymentMode = "snap" | "core_api";
export type PaymentMethod = "snap" | "qris" | "va" | "ewallet";
export type VaBank = "bca" | "bni" | "bri" | "cimb" | "permata" | "mandiri";
export type EwalletProvider = "gopay" | "shopeepay";
export type DonationStatus =
  | "processing"
  | "pending"
  | "success"
  | "expired"
  | "failed";

export interface PaymentInstructions {
  snap_js_url?: string | null;
  qr_url?: string | null;
  qr_string?: string | null;
  bank?: string | null;
  va_number?: string | null;
  biller_code?: string | null;
  bill_key?: string | null;
  deeplink_url?: string | null;
  payment_url?: string | null;
}

export interface Donation {
  uuid: string;
  order_id?: string | null;
  donation_type: DonationType | string;
  description?: string;
  amount: number;
  total_amount?: number;
  amount_uniq?: number;
  admin_fee?: number;
  admin_fee_pct?: number;
  credit_amount?: number;
  fee_by?: string;
  mode?: PaymentMode | string | null;
  metode?: PaymentMethod | string | null;
  payment_type?: string | null;
  bank?: VaBank | string | null;
  ewallet_provider?: EwalletProvider | string | null;
  donor_name?: string | null;
  donor_email?: string | null;
  snap_token?: string | null;
  client_key?: string | null;
  is_production?: boolean;
  qris_method?: string;
  qr_url?: string | null;
  qris_image?: string | null;
  payment_url?: string | null;
  payment_instructions?: PaymentInstructions | null;
  status: DonationStatus;
  is_test?: boolean;
  expired_at?: string | null;
  paid_at?: string | null;
  created_at?: string;
}

export interface CreateDonationPayload {
  request_id: string;
  donation_type: DonationType;
  amount: number;
  mode: PaymentMode;
  metode: PaymentMethod;
  bank?: VaBank;
  ewallet_provider?: EwalletProvider;
  donor_name?: string;
  donor_email?: string;
}

export interface DonationPagination {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

export interface DonationListResponse {
  items: Donation[];
  pagination: DonationPagination;
}

export interface ApiEnvelope<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface ZiswafSessionUser {
  id?: string;
  nama_lengkap?: string;
  role_id?: string;
  nm_role?: string;
}

export interface ZiswafSession {
  user: ZiswafSessionUser;
  expires_at: string;
}

const isAxiosUnauthorized = (error: unknown) =>
  axios.isAxiosError(error) && error.response?.status === 401;

export const getZiswafErrorMessage = (error: unknown) => {
  if (
    axios.isAxiosError<{
      message?: string;
      errors?: Record<string, string[] | string>;
    }>(error)
  ) {
    const validationErrors = error.response?.data?.errors;
    if (validationErrors && typeof validationErrors === "object") {
      const firstError = Object.values(validationErrors).flat()[0];
      if (typeof firstError === "string" && firstError.trim()) {
        return firstError;
      }
    }
    return (
      error.response?.data?.message ?? "Permintaan gagal. Silakan coba lagi."
    );
  }
  if (error instanceof Error) return error.message;
  return "Terjadi kesalahan saat menghubungi layanan ZISWAF.";
};

export const getZiswafStatusCode = (error: unknown) =>
  axios.isAxiosError(error) ? (error.response?.status ?? null) : null;

export const getRetryAfterSeconds = (error: unknown) => {
  if (!axios.isAxiosError(error)) return null;
  const value = error.response?.headers["retry-after"];
  const seconds = Number(value);
  return Number.isFinite(seconds) && seconds > 0 ? seconds : null;
};

export const startZiswafSession = async () => {
  const response =
    await ziswafApi.post<ApiEnvelope<ZiswafSession>>("/ziswaf/session");
  if (
    !response.data.success ||
    !response.data.data?.user ||
    !response.data.data.expires_at
  ) {
    throw new Error(
      response.data.message || "Respons sesi ZISWAF tidak lengkap.",
    );
  }
  return response.data.data;
};

export const endZiswafSession = async () => {
  await ziswafApi.delete("/ziswaf/session");
};

export const createDonation = async (payload: CreateDonationPayload) => {
  const cleanedPayload: CreateDonationPayload = {
    request_id: payload.request_id,
    donation_type: payload.donation_type,
    amount: payload.amount,
    mode: payload.mode,
    metode: payload.metode,
    ...(payload.mode === "core_api" && payload.metode === "va" && payload.bank
      ? { bank: payload.bank }
      : {}),
    ...(payload.mode === "core_api" &&
    payload.metode === "ewallet" &&
    payload.ewallet_provider
      ? { ewallet_provider: payload.ewallet_provider }
      : {}),
    ...(payload.donor_name?.trim()
      ? { donor_name: payload.donor_name.trim() }
      : {}),
    ...(payload.donor_email?.trim()
      ? { donor_email: payload.donor_email.trim() }
      : {}),
  };

  const response = await ziswafApi.post<ApiEnvelope<Donation>>(
    "/ziswaf/donations",
    cleanedPayload,
  );
  return response.data;
};

const getDonationResponse = (
  response: AxiosResponse<ApiEnvelope<Donation>>,
) => {
  if (!response.data.success || !response.data.data) {
    throw new Error(response.data.message || "Data transaksi tidak tersedia.");
  }
  return response.data.data;
};

const getDonationListResponse = (
  response: AxiosResponse<ApiEnvelope<DonationListResponse | Donation[]>>,
): DonationListResponse => {
  if (!response.data.success || !response.data.data) {
    throw new Error(response.data.message || "Riwayat donasi tidak tersedia.");
  }

  if (Array.isArray(response.data.data)) {
    return {
      items: response.data.data,
      pagination: {
        current_page: 1,
        last_page: 1,
        per_page: response.data.data.length || 15,
        total: response.data.data.length,
      },
    };
  }

  return {
    items: response.data.data.items ?? [],
    pagination: response.data.data.pagination ?? {
      current_page: 1,
      last_page: 1,
      per_page: 15,
      total: response.data.data.items?.length ?? 0,
    },
  };
};

export const fetchDonation = async (
  uuid: string,
  refreshSession: () => Promise<void>,
) => {
  const path = `/ziswaf/donations/${encodeURIComponent(uuid)}`;
  try {
    return getDonationResponse(
      await ziswafApi.get<ApiEnvelope<Donation>>(path),
    );
  } catch (error) {
    if (!isAxiosUnauthorized(error)) throw error;

    await refreshSession();
    return getDonationResponse(
      await ziswafApi.get<ApiEnvelope<Donation>>(path),
    );
  }
};

export const fetchDonations = async (
  params: { page?: number; per_page?: number },
  refreshSession: () => Promise<void>,
) => {
  const queryParams = {
    page: params.page ?? 1,
    per_page: params.per_page ?? 15,
  };
  try {
    return getDonationListResponse(
      await ziswafApi.get<ApiEnvelope<DonationListResponse | Donation[]>>(
        "/ziswaf/donations",
        { params: queryParams },
      ),
    );
  } catch (error) {
    if (!isAxiosUnauthorized(error)) throw error;

    await refreshSession();
    return getDonationListResponse(
      await ziswafApi.get<ApiEnvelope<DonationListResponse | Donation[]>>(
        "/ziswaf/donations",
        { params: queryParams },
      ),
    );
  }
};
