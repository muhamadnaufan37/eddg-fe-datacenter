import { useEffect, useState } from "react";
import { useFormik } from "formik";
import { Link, useNavigate } from "react-router-dom";
import * as Yup from "yup";
import type { InputActionMeta } from "react-select";

import {
  PrimeInputText,
  PrimeSelect,
  StepperHeader,
} from "../../../components/forms/FormFields";
import {
  searchSensusData,
  fetchNamaPesertaSensusReference,
} from "../../../services/dataCenter";
import type { ReferenceOption } from "../../../services/dataCenter";
import { showToast } from "../../../services/toast";
import Sensitive from "../../../components/Sensitive";
import { extractArrayResult } from "../../../utils/response";
import { maskText } from "../../../utils/text";
import Breadcrumb from "../../../components/ui/Breadcrumb";
import { ErrorState } from "../../../components/ui/StateView";
import { usePageTitle } from "../../../hooks/usePageTitle";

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

type SensusSearchValues = {
  nama_lengkap: string;
  tanggal_lahir: string;
  nama_ortu: string;
};

type SensusSearchRecord = {
  id?: number;
  uuid?: string;
  kodeUuid?: string;
  kode_cari_data?: string;
  nama_lengkap?: string;
  nama_panggilan?: string;
  tempat_lahir?: string;
  tanggal_lahir?: string;
  umur?: number;
  alamat?: string;
  jenis_kelamin?: string;
  no_telepon?: string;
  nama_ayah?: string;
  nama_ibu?: string;
  hoby?: string;
  nm_pekerjaan?: string;
  usia_menikah?: string;
  kriteria_pasangan?: string;
  status_pernikahan?: boolean;
  nm_daerah?: string;
  nm_desa?: string;
  nm_kelompok?: string;
  img_url?: string;
};

const SensusSearchPage = () => {
  usePageTitle("Cari Data Sensus");
  const navigate = useNavigate();
  const [isSearching, setIsSearching] = useState(false);
  const [results, setResults] = useState<SensusSearchRecord[]>([]);
  const [searched, setSearched] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [namaOptions, setNamaOptions] = useState<ReferenceOption[]>([]);
  const [loadingOptions, setLoadingOptions] = useState(false);
  const [namaSearchTerm, setNamaSearchTerm] = useState("");

  useEffect(() => {
    let cancelled = false;

    const loadNamaOptions = async () => {
      try {
        setLoadingOptions(true);
        const options = await fetchNamaPesertaSensusReference({
          search: namaSearchTerm,
        });

        if (!cancelled) {
          setNamaOptions(options);
        }
      } catch {
        if (!cancelled) {
          showToast(
            "warn",
            "Referensi nama gagal dimuat",
            "Anda tetap dapat mengetik nama peserta secara manual.",
          );
        }
      } finally {
        if (!cancelled) {
          setLoadingOptions(false);
        }
      }
    };

    const timeoutId = window.setTimeout(() => {
      void loadNamaOptions();
    }, 250);

    return () => {
      cancelled = true;
      window.clearTimeout(timeoutId);
    };
  }, [namaSearchTerm]);

  const formik = useFormik<SensusSearchValues>({
    initialValues: {
      nama_lengkap: "",
      tanggal_lahir: "",
      nama_ortu: "",
    },
    validationSchema: Yup.object({
      nama_lengkap: Yup.string().required("Nama lengkap wajib diisi"),
      tanggal_lahir: Yup.string().required("Tanggal lahir wajib diisi"),
      nama_ortu: Yup.string().required("Nama orang tua wajib diisi"),
    }),
    onSubmit: async (values) => {
      try {
        setIsSearching(true);
        setSearchError(null);
        const response = await searchSensusData(values);
        const data = extractArrayResult<SensusSearchRecord>(response);
        setResults(data);
        setSearched(true);

        if (data.length === 0) {
          showToast(
            "info",
            "Tidak ditemukan",
            response?.message ?? "Data tidak ditemukan.",
          );
          return;
        }

        showToast(
          "success",
          "Berhasil",
          response?.message ?? "Data berhasil ditemukan.",
        );
      } catch (error: unknown) {
        const message = getErrorMessage(error, "Gagal mencari data sensus.");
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
          { label: "Menu Sensus", to: "/digital-data/sensus" },
          { label: "Cari Data Sensus" },
        ]}
      />
      <StepperHeader
        title="Cari Data Sensus"
        description="Pilih nama peserta, tanggal lahir, dan nama orang tua untuk mempersempit hasil pencarian sensus."
        steps={["Form Cari Data", "Hasil"]}
        activeStep={0}
      />

      <form
        onSubmit={formik.handleSubmit}
        className="space-y-6 rounded-3xl border-2 border-[#cbdcf5] bg-white p-6 shadow-sm dark:border-[#526d82] dark:bg-[#27374d] sm:p-7"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-extrabold text-slate-900 dark:text-[#dde6ed]">
            Form Cari Data Sensus
          </h2>
          <button
            type="button"
            onClick={() => navigate("/digital-data/sensus")}
            className="rounded-2xl border-2 border-[#cbdcf5] bg-white px-4 py-2 text-xs font-bold text-[#2373f4] transition hover:border-[#2373f4] hover:bg-[#edf2f9] dark:border-[#526d82] dark:bg-[#1c2736] dark:text-[#65d0f4]"
          >
            ← Kembali
          </button>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <PrimeSelect
            label="Nama lengkap"
            name="nama_lengkap"
            formik={formik}
            required
            options={namaOptions}
            isLoading={loadingOptions}
            placeholder="Ketik nama lengkap peserta..."
            onInputChange={(
              inputValue: string,
              actionMeta: InputActionMeta,
            ) => {
              if (actionMeta.action === "input-change") {
                setNamaSearchTerm(inputValue);
                if (inputValue.trim()) {
                  formik.setFieldValue("nama_lengkap", inputValue.trim());
                }
              }

              return inputValue;
            }}
          />
          <PrimeInputText
            label="Tanggal lahir"
            name="tanggal_lahir"
            formik={formik}
            required
            type="date"
          />
          <div className="md:col-span-2">
            <PrimeInputText
              label="Nama orang tua"
              name="nama_ortu"
              formik={formik}
              required
              placeholder="Isi nama ayah atau ibu"
            />
          </div>
        </div>

        <div className="flex justify-end border-t border-[#cbdcf5]/70 pt-5 dark:border-[#526d82]/60">
          <button
            type="submit"
            disabled={isSearching}
            className="rounded-2xl bg-[#2373f4] px-6 py-3 text-sm font-bold text-white shadow-md shadow-[#2373f4]/25 transition hover:bg-[#195ac7] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSearching ? "Mencari Data..." : "Cari Data Sensus"}
          </button>
        </div>
      </form>

      {searched ? (
        searchError ? (
          <ErrorState
            title="Pencarian sensus gagal"
            description={searchError}
            onRetry={() => void formik.submitForm()}
          />
        ) : results.length > 0 ? (
          <div className="grid gap-4 lg:grid-cols-2">
            {results.map((record: SensusSearchRecord, index) => {
              const detailCode =
                record.uuid ?? record.kodeUuid ?? record.kode_cari_data;

              return (
                <div
                  key={`${record.kode_cari_data ?? index}`}
                  className="rounded-3xl border-2 border-[#cbdcf5] bg-white p-6 shadow-sm dark:border-[#526d82] dark:bg-[#27374d]"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#2373f4] dark:text-[#65d0f4]">
                        Hasil Sensus
                      </p>
                      <h3 className="mt-1 text-lg font-extrabold text-slate-900 dark:text-[#dde6ed]">
                        <Sensitive
                          value={record.nama_lengkap ?? "Data sensus"}
                        />
                      </h3>
                    </div>
                    {detailCode ? (
                      <Link
                        to={`/digital-data/sensus/search/${detailCode}`}
                        className="rounded-2xl border-2 border-[#cbdcf5] bg-white px-4 py-2 text-xs font-bold text-[#2373f4] transition hover:border-[#2373f4] hover:bg-[#edf2f9] dark:border-[#526d82] dark:bg-[#1c2736] dark:text-[#65d0f4]"
                      >
                        Detail →
                      </Link>
                    ) : null}
                  </div>

                  <div className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
                    <div className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-800/60">
                      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
                        Kode cari data
                      </p>
                      <p className="mt-2 font-semibold text-slate-900 dark:text-white">
                        <Sensitive value={maskText(record.kode_cari_data)} />
                      </p>
                    </div>
                    <div className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-800/60">
                      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
                        Tanggal lahir
                      </p>
                      <p className="mt-2 font-semibold text-slate-900 dark:text-white">
                        <Sensitive value={record.tanggal_lahir} />
                      </p>
                    </div>
                    <div className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-800/60">
                      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
                        Jenis kelamin
                      </p>
                      <p className="mt-2 font-semibold text-slate-900 dark:text-white">
                        <Sensitive value={record.jenis_kelamin} />
                      </p>
                    </div>
                    <div className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-800/60">
                      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
                        Kelompok
                      </p>
                      <p className="mt-2 font-semibold text-slate-900 dark:text-white">
                        <Sensitive value={record.nm_kelompok} />
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500 shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
            Data sensus tidak ditemukan.
          </div>
        )
      ) : null}
    </div>
  );
};

export default SensusSearchPage;
