import { FiHome } from "react-icons/fi";
import { Link } from "react-router-dom";
import { usePageTitle } from "../../hooks/usePageTitle";

function ErrorPage() {
  usePageTitle("Halaman Tidak Ditemukan");

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col items-center justify-center py-10">
      <section className="flex w-full flex-col items-center rounded-2xl border border-slate-200 bg-white p-6 text-center dark:border-slate-700 dark:bg-slate-900 sm:p-8">
        <img
          src="/emptyState.svg"
          width={220}
          height={165}
          className="mx-auto h-auto max-w-[220px]"
          alt="Ilustrasi halaman tidak ditemukan"
        />
        <h1 className="mt-5 text-2xl font-extrabold text-slate-900 dark:text-white">
          404: Halaman Tidak Ditemukan
        </h1>
        <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          Alamat yang Anda buka tidak tersedia atau sudah dipindahkan. Kembali
          ke beranda untuk memilih layanan SIPANDA.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-blue-700 px-5 text-sm font-bold text-white transition hover:bg-blue-800"
        >
          <FiHome aria-hidden="true" className="h-4 w-4" />
          Kembali ke Beranda
        </Link>
      </section>
    </div>
  );
}

export default ErrorPage;
