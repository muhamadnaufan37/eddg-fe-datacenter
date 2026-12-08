import { useState } from "react";
import { useFormik } from "formik";
import { Link } from "react-router-dom";
import * as Yup from "yup";
import {
  FiArrowLeft,
  FiMessageSquare,
  FiSearch,
  FiTag,
  FiUser,
} from "react-icons/fi";
import { searchPengaduanData } from "../../../services/dataCenter";
import { showToast } from "../../../services/toast";
import { extractArrayResult } from "../../../utils/response";
import Breadcrumb from "../../../components/ui/Breadcrumb";
import { EmptyState, ErrorState } from "../../../components/ui/StateView";
import { usePageTitle } from "../../../hooks/usePageTitle";

type PengaduanSearchValues = {
  kontak: string;
};

type PengaduanRecord = {
  id?: number;
  uuid?: string;
  nama_lengkap?: string;
  kontak?: string;
  jenis_pengaduan?: string;
  subjek?: string;
  isi_pengaduan?: string;
  lampiran?: string;
  lampiran_url?: string;
  nama_kelompok?: string;
  status_pengaduan?: string;
  balasan_admin?: string | null;
  tanggal_dibalas?: string | null;
  dibalas_oleh?: number | null;
  dibalas_oleh_user?: {
    nama_lengkap?: string;
    username?: string;
  } | null;
  created_at?: string;
  updated_at?: string;
};

const getErrorMessage = (error: unknown, fallback: string) => {
  if (
    typeof error === "object" &&
    error !== null &&
    "response" in error &&
    typeof (error as { response?: { data?: { message?: unknown } } }).response
      ?.data?.message === "string"
  ) {
    return (error as { response: { data: { message: string } } }).response.data
      .message;
  }
  if (error instanceof Error && error.message) return error.message;
  return fallback;
};

const shouldShowReply = (record: PengaduanRecord) => {
  return !(
    record.dibalas_oleh === null && record.status_pengaduan === "pending"
  );
};

const PengaduanSearchPage = () => {
  usePageTitle("Lacak Tiket Pengaduan");

  const [isSearching, setIsSearching] = useState(false);
  const [results, setResults] = useState<PengaduanRecord[]>([]);
  const [searched, setSearched] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);

  const formik = useFormik<PengaduanSearchValues>({
    initialValues: { kontak: "62" },
    validationSchema: Yup.object({
      kontak: Yup.string()
        .required("Kontak wajib diisi")
        .test("phone", "Format kontak tidak valid (contoh: 628123456789)", (value) => {
          if (!value) return false;
          return /^62\d{9,12}$/.test(value);
        }),
    }),
    onSubmit: async (values) => {
      try {
        setIsSearching(true);
        setSearchError(null);
        const response = await searchPengaduanData(values);
        const data = extractArrayResult<PengaduanRecord>(response);
        setResults(data);
        setSearched(true);

        if (data.length === 0) {
          showToast(
            "info",
            "Tidak ditemukan",
            response?.message ?? "Data pengaduan tidak ditemukan.",
          );
          return;
        }

        showToast(
          "success",
          "Berhasil",
          response?.message ?? "Data pengaduan ditemukan.",
        );
      } catch (error: unknown) {
        const message = getErrorMessage(
          error,
          "Gagal mencari data pengaduan. Periksa koneksi Anda dan coba lagi.",
        );
        setResults([]);
        setSearched(true);
        setSearchError(message);
        showToast("error", "Gagal", message);
      } finally {
        setIsSearching(false);
      }
    },
  });

  return (
    <div className="w-full space-y-6">
      <Breadcrumb
        items={[
          { label: "Beranda", to: "/" },
          { label: "Menu Pengaduan", to: "/digital-data/pengaduan" },
          { label: "Lacak Tiket" },
        ]}
      />

      <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-900 sm:p-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div className="max-w-2xl">
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
              Lacak Tiket Pengaduan
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
              Pantau status laporan dan balasan admin. Masukkan nomor kontak
              terdaftar dengan awalan 62 untuk melihat riwayat tiket Anda.
            </p>
          </div>

          <Link
            to="/digital-data/pengaduan"
            className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 text-xs font-bold text-slate-800 transition hover:border-blue-700 hover:bg-blue-50 hover:text-blue-700 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
          >
            <FiArrowLeft aria-hidden="true" />
            Kembali ke Pengaduan
          </Link>
        </div>

        <form
          onSubmit={formik.handleSubmit}
          className="mt-6 max-w-2xl space-y-2"
        >
          <label
            htmlFor="kontak"
            className="block text-xs font-bold text-slate-700 dark:text-slate-200"
          >
            Nomor Kontak Pelapor (awalan 62)
          </label>
          <div className="flex flex-col gap-2.5 sm:flex-row">
            <div className="relative flex-1">
              <FiSearch
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-600 dark:text-slate-300"
              />
              <input
                id="kontak"
                type="tel"
                inputMode="numeric"
                {...formik.getFieldProps("kontak")}
                placeholder="Contoh: 628123456789"
                className="min-h-12 w-full rounded-xl border border-slate-300 bg-slate-50 py-3 pl-10 pr-4 text-sm font-bold text-slate-900 placeholder:font-normal placeholder:text-slate-500 focus:border-blue-700 focus:bg-white dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:placeholder:text-slate-400 dark:focus:border-blue-400"
              />
            </div>
            <button
              type="submit"
              disabled={isSearching}
              className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-blue-700 px-6 text-sm font-bold text-white transition hover:bg-blue-800 disabled:opacity-60"
            >
              {isSearching ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  Mencari...
                </>
              ) : (
                "Lacak Tiket"
              )}
            </button>
          </div>

          {formik.touched.kontak && formik.errors.kontak && (
            <p
              role="alert"
              className="text-xs font-semibold text-rose-700 dark:text-rose-300"
            >
              {formik.errors.kontak}
            </p>
          )}
        </form>
      </section>

      {searched ? (
        searchError ? (
          <ErrorState
            title="Gagal memuat tiket pengaduan"
            description={searchError}
            onRetry={() => void formik.submitForm()}
          />
        ) : results.length > 0 ? (
          <div className="grid gap-5 lg:grid-cols-2">
            {results.map((record, index) => {
              const showReply = shouldShowReply(record);
              const isResolved =
                record.status_pengaduan?.toLowerCase() === "selesai" ||
                record.status_pengaduan?.toLowerCase() === "resolved";

              return (
                <article
                  key={`${record.uuid ?? record.id ?? index}`}
                  className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900"
                >
                  <div className="flex flex-col gap-3 border-b border-slate-200 p-5 dark:border-slate-700 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0">
                      <p className="flex items-center gap-1.5 text-xs font-bold text-slate-600 dark:text-slate-300">
                        <FiTag aria-hidden="true" />
                        Tiket Pengaduan
                      </p>
                      <h2 className="mt-1 line-clamp-2 text-lg font-extrabold text-slate-900 dark:text-white">
                        {record.subjek ?? "Tanpa Subjek"}
                      </h2>
                    </div>

                    <div className="shrink-0">
                      {isResolved ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-900 dark:bg-emerald-900/40 dark:text-emerald-200">
                          Selesai
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900 dark:bg-amber-900/40 dark:text-amber-200">
                          {record.status_pengaduan ?? "Menunggu"}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex-1 space-y-5 p-5">
                    <dl className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <dt className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                          Nama Lengkap
                        </dt>
                        <dd className="mt-0.5 text-sm font-bold text-slate-900 dark:text-white">
                          {record.nama_lengkap ?? "-"}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                          Kontak
                        </dt>
                        <dd className="mt-0.5 text-sm font-bold text-slate-900 dark:text-white">
                          {record.kontak ?? "-"}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                          Jenis Pengaduan
                        </dt>
                        <dd className="mt-0.5 text-sm font-bold text-slate-900 dark:text-white">
                          {record.jenis_pengaduan ?? "-"}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                          Kelompok
                        </dt>
                        <dd className="mt-0.5 text-sm font-bold text-slate-900 dark:text-white">
                          {record.nama_kelompok ?? "-"}
                        </dd>
                      </div>
                    </dl>

                    <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800/60">
                      <p className="text-xs font-bold text-slate-600 dark:text-slate-300">
                        Isi Pengaduan
                      </p>
                      <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-slate-800 dark:text-slate-200">
                        {record.isi_pengaduan ?? "-"}
                      </p>
                    </div>

                    {showReply && (
                      <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 dark:border-emerald-800 dark:bg-emerald-950/30">
                        <div className="mb-3 flex flex-col gap-1 border-b border-emerald-200 pb-3 dark:border-emerald-800 sm:flex-row sm:items-center sm:justify-between">
                          <p className="flex items-center gap-1.5 text-xs font-bold text-emerald-900 dark:text-emerald-200">
                            <FiMessageSquare aria-hidden="true" />
                            Balasan Admin
                          </p>
                          <span className="text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                            {record.tanggal_dibalas ?? "-"}
                          </span>
                        </div>
                        <p className="whitespace-pre-wrap text-sm font-medium leading-relaxed text-emerald-950 dark:text-emerald-100">
                          {record.balasan_admin ?? "-"}
                        </p>
                        <div className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                          <FiUser aria-hidden="true" />
                          {record.dibalas_oleh_user?.nama_lengkap ?? "Admin"}
                        </div>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <EmptyState
            title="Tidak ada tiket ditemukan"
            description="Belum ada tiket pengaduan untuk nomor kontak tersebut. Pastikan nomor diawali 62 atau buat laporan baru."
            icon={<FiSearch aria-hidden="true" className="h-6 w-6" />}
            action={
              <Link
                to="/digital-data/pengaduan/eticket"
                className="inline-flex min-h-11 items-center justify-center rounded-xl bg-blue-700 px-5 text-sm font-bold text-white transition hover:bg-blue-800"
              >
                Buat E-Ticket Baru
              </Link>
            }
          />
        )
      ) : null}
    </div>
  );
};

export default PengaduanSearchPage;
