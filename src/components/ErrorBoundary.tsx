import { FiAlertTriangle, FiHome, FiRefreshCw } from "react-icons/fi";
import { isRouteErrorResponse, Link, useRouteError } from "react-router-dom";

const RouteErrorBoundary = () => {
  const error = useRouteError();

  let title = "Terjadi Kesalahan pada Halaman";
  let description =
    "Sistem mengalami kendala tak terduga saat memuat halaman ini. Muat ulang halaman atau kembali ke beranda.";

  if (isRouteErrorResponse(error)) {
    title = `${error.status} ${error.statusText || "Kesalahan"}`;
    description =
      typeof error.data === "string" && error.data
        ? error.data
        : description;
  } else if (error instanceof Error && error.message) {
    description = error.message;
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#eef3f9] p-4 dark:bg-slate-950">
      <section
        role="alert"
        className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm dark:border-slate-700 dark:bg-slate-900 sm:p-8"
      >
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300">
          <FiAlertTriangle aria-hidden="true" className="h-7 w-7" />
        </div>
        <h1 className="mt-4 text-xl font-extrabold text-slate-900 dark:text-white">
          {title}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          {description}
        </p>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-300 px-4 text-sm font-bold text-slate-800 transition hover:bg-slate-50 dark:border-slate-600 dark:text-slate-100 dark:hover:bg-slate-800"
          >
            <FiRefreshCw aria-hidden="true" className="h-4 w-4" />
            Muat Ulang
          </button>
          <Link
            to="/"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-blue-700 px-5 text-sm font-bold text-white transition hover:bg-blue-800"
          >
            <FiHome aria-hidden="true" className="h-4 w-4" />
            Kembali ke Beranda
          </Link>
        </div>
      </section>
    </div>
  );
};

export default RouteErrorBoundary;
