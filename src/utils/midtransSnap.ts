export interface MidtransSnapResult {
  order_id?: string;
  transaction_id?: string;
  transaction_status?: string;
  payment_type?: string;
  status_code?: string;
  status_message?: string;
  gross_amount?: string;
  [key: string]: unknown;
}

export interface MidtransSnapCallbacks {
  onSuccess?: (result: MidtransSnapResult) => void;
  onPending?: (result: MidtransSnapResult) => void;
  onError?: (result: MidtransSnapResult) => void;
  onClose?: () => void;
}

interface MidtransSnapGlobal {
  pay: (snapToken: string, callbacks?: MidtransSnapCallbacks) => void;
  hide?: () => void;
}

declare global {
  interface Window {
    snap?: MidtransSnapGlobal;
  }
}

export interface LoadMidtransSnapOptions {
  snapJsUrl?: string | null;
  clientKey?: string | null;
  isProduction?: boolean;
}

const SNAP_SCRIPT_ID = "midtrans-snap-script";
const SANDBOX_SNAP_JS_URL = "https://app.sandbox.midtrans.com/snap/snap.js";
const PRODUCTION_SNAP_JS_URL = "https://app.midtrans.com/snap/snap.js";

let loadingPromise: Promise<MidtransSnapGlobal> | null = null;
let loadedKey: string | null = null;

export const resolveSnapJsUrl = (options: LoadMidtransSnapOptions) => {
  if (options.snapJsUrl && options.snapJsUrl.trim()) {
    return options.snapJsUrl.trim();
  }
  return options.isProduction ? PRODUCTION_SNAP_JS_URL : SANDBOX_SNAP_JS_URL;
};

export const loadMidtransSnap = (
  options: LoadMidtransSnapOptions,
): Promise<MidtransSnapGlobal> => {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return Promise.reject(
      new Error("Midtrans Snap hanya dapat dimuat di browser."),
    );
  }

  const scriptUrl = resolveSnapJsUrl(options);
  const clientKey = options.clientKey?.trim() ?? "";
  const cacheKey = `${scriptUrl}|${clientKey}`;

  if (window.snap?.pay && loadedKey === cacheKey) {
    return Promise.resolve(window.snap);
  }

  if (loadingPromise && loadedKey === cacheKey) {
    return loadingPromise;
  }

  const existingScript = document.getElementById(SNAP_SCRIPT_ID);
  if (existingScript) {
    const existingSrc = existingScript.getAttribute("src") ?? "";
    const existingClientKey =
      existingScript.getAttribute("data-client-key") ?? "";

    if (
      existingSrc === scriptUrl &&
      existingClientKey === clientKey &&
      window.snap?.pay
    ) {
      loadedKey = cacheKey;
      return Promise.resolve(window.snap);
    }

    existingScript.remove();
    delete window.snap;
  }

  loadedKey = cacheKey;
  loadingPromise = new Promise<MidtransSnapGlobal>((resolve, reject) => {
    const script = document.createElement("script");
    script.id = SNAP_SCRIPT_ID;
    script.src = scriptUrl;
    script.async = true;

    if (clientKey) {
      script.setAttribute("data-client-key", clientKey);
    }

    const timeoutId = window.setTimeout(() => {
      loadingPromise = null;
      reject(new Error("Waktu memuat Midtrans Snap habis. Gunakan tautan pembayaran."));
    }, 15_000);

    script.onload = () => {
      window.clearTimeout(timeoutId);
      loadingPromise = null;
      if (window.snap?.pay) {
        resolve(window.snap);
      } else {
        reject(new Error("Midtrans Snap tidak tersedia setelah skrip dimuat."));
      }
    };

    script.onerror = () => {
      window.clearTimeout(timeoutId);
      loadingPromise = null;
      script.remove();
      reject(
        new Error(
          "Gagal memuat popup Midtrans Snap. Silakan lanjutkan lewat halaman pembayaran.",
        ),
      );
    };

    document.head.appendChild(script);
  });

  return loadingPromise;
};
