import { useRef } from "react";
import { Formik, Form, Field, type FieldProps, type FormikHelpers } from "formik";
import { Link, useNavigate } from "react-router-dom";
import * as Yup from "yup";
import { Toast } from "primereact/toast";
import axios from "axios";
import { FiArrowLeft } from "react-icons/fi";
import { axiosServices } from "../../../services/axios";
import { useInspectContext } from "../../../contexts/InspectContext";
import Breadcrumb from "../../../components/ui/Breadcrumb";
import { usePageTitle } from "../../../hooks/usePageTitle";

interface CekPajakFormValues {
  no_polisi1: string;
  no_polisi2: string;
  no_polisi3: string;
  kd_plat: string;
  bayar_kedepan: string;
}

const optionsDataProgresif = [
  { value: "1", label: "Pribadi (Hitam / Putih)" },
  { value: "2", label: "Instansi (Merah)" },
  { value: "3", label: "Umum (Kuning)" },
];

const validationSchema = Yup.object().shape({
  no_polisi1: Yup.string().required("Kode wilayah wajib diisi"),
  no_polisi2: Yup.string().required("Nomor polisi wajib diisi"),
  no_polisi3: Yup.string().required("Seri huruf wajib diisi"),
});

const initialValues: CekPajakFormValues = {
  no_polisi1: "",
  no_polisi2: "",
  no_polisi3: "",
  kd_plat: "1",
  bayar_kedepan: "",
};

const getPlateColors = (kdPlat: string) => {
  switch (kdPlat) {
    case "2":
      return {
        wrapper: "border-red-800 bg-red-700 dark:border-red-900",
        input: "text-white placeholder-white/60",
        footer: "border-red-900/40 bg-red-800 text-red-100",
      };
    case "3":
      return {
        wrapper: "border-amber-700 bg-amber-300 dark:border-amber-600",
        input: "text-slate-900 placeholder-slate-700/60",
        footer: "border-amber-700/30 bg-amber-400 text-slate-900",
      };
    case "1":
    default:
      return {
        wrapper: "border-slate-400 bg-white dark:border-slate-500 dark:bg-slate-100",
        input: "text-slate-900 placeholder-slate-400",
        footer: "border-slate-300 bg-slate-100 text-slate-700",
      };
  }
};

const CekPajakKendaraanPage = () => {
  usePageTitle("Cek Pajak Kendaraan");

  const navigate = useNavigate();
  const { isInspectOpen } = useInspectContext();
  const toastRef = useRef<Toast>(null);

  const input1Ref = useRef<HTMLInputElement>(null);
  const input2Ref = useRef<HTMLInputElement>(null);
  const input3Ref = useRef<HTMLInputElement>(null);

  const handleSubmit = async (
    values: CekPajakFormValues,
    { setSubmitting }: FormikHelpers<CekPajakFormValues>,
  ) => {
    try {
      const response = await axiosServices().post(
        `/api/v1/data_center/sambara/info-pajak`,
        {
          objek_pajak_no_polisi1: values.no_polisi1,
          objek_pajak_no_polisi2: values.no_polisi2,
          objek_pajak_no_polisi3: values.no_polisi3,
          objek_pajak_kd_plat: values.kd_plat || "1",
          bayar_kedepan: "",
        },
      );

      const result = response.data;
      const isValidResult =
        result?.success !== false && result?.data?.success !== false;

      if (isValidResult) {
        navigate(`/digital-data/sambara/cek-pajak-kendaraan/result`, {
          state: { detailData: result, values },
          replace: true,
        });
      } else {
        toastRef.current?.show({
          severity: "error",
          summary: "Gagal",
          detail:
            result?.data?.message ||
            result?.message ||
            "Data kendaraan tidak ditemukan atau terjadi kesalahan.",
          life: 4000,
        });
      }
    } catch (error: unknown) {
      let detail =
        "Tidak dapat menghubungi server. Periksa koneksi internet Anda dan coba lagi.";
      if (axios.isAxiosError<{ message?: string }>(error)) {
        detail = error.response?.data?.message || error.message || detail;
      } else if (error instanceof Error && error.message) {
        detail = error.message;
      }
      toastRef.current?.show({
        severity: "error",
        summary: "Gagal",
        detail,
        life: 4000,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6">
      <Breadcrumb
        items={[
          { label: "Beranda", to: "/" },
          { label: "Cek Pajak Kendaraan" },
        ]}
      />

      <div className="space-y-2 text-center">
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
          Cek Pajak Kendaraan
        </h1>
        <p className="mx-auto max-w-xl text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
          Cek rincian tagihan pajak kendaraan bermotor (PKB) dengan memasukkan
          nomor registrasi dan jenis TNKB. Khusus kendaraan terdaftar di wilayah
          Jawa Barat.
        </p>
      </div>

      <Toast ref={toastRef} />

      <Formik<CekPajakFormValues>
        initialValues={initialValues}
        validationSchema={validationSchema}
        onSubmit={handleSubmit}
        validateOnChange
        validateOnBlur
      >
        {({ errors, touched, isSubmitting, values, setFieldValue }) => {
          const pColor = getPlateColors(values.kd_plat || "1");

          return (
            <Form className="mx-auto max-w-2xl">
              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900">
                <div className="space-y-6 p-5 sm:p-8">
                  <fieldset className="space-y-3">
                    <legend className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                      Nomor Polisi (NRKB)
                    </legend>

                    <div
                      className={`mx-auto flex w-full max-w-md flex-col overflow-hidden rounded-xl border-4 transition-colors ${pColor.wrapper}`}
                    >
                      <div className="flex items-center justify-center gap-1 p-2 sm:gap-2">
                        <Field name="no_polisi1">
                          {({ field }: FieldProps<string>) => (
                            <input
                              {...field}
                              id="no_polisi1"
                              maxLength={2}
                              ref={input1Ref}
                              readOnly={isInspectOpen}
                              aria-label="Kode wilayah pelat nomor (1-2 huruf, contoh D)"
                              className={`w-[25%] rounded-lg bg-transparent py-1 text-center text-3xl font-black uppercase tracking-wider focus-visible:ring-2 focus-visible:ring-blue-600 sm:text-5xl ${pColor.input} ${
                                errors.no_polisi1 && touched.no_polisi1
                                  ? "ring-2 ring-rose-500"
                                  : ""
                              }`}
                              placeholder={isInspectOpen ? "**" : "D"}
                              onChange={(e) => {
                                const value = e.target.value
                                  .toUpperCase()
                                  .replace(/[^A-Z]/g, "");
                                void setFieldValue("no_polisi1", value);
                                if (value.length === 2) {
                                  input2Ref.current?.focus();
                                }
                              }}
                            />
                          )}
                        </Field>

                        <Field name="no_polisi2">
                          {({ field }: FieldProps<string>) => (
                            <input
                              {...field}
                              id="no_polisi2"
                              maxLength={4}
                              inputMode="numeric"
                              ref={input2Ref}
                              readOnly={isInspectOpen}
                              aria-label="Angka pelat nomor (1-4 digit, contoh 1234)"
                              className={`w-[40%] rounded-lg bg-transparent py-1 text-center text-3xl font-black tracking-wider focus-visible:ring-2 focus-visible:ring-blue-600 sm:text-5xl ${pColor.input} ${
                                errors.no_polisi2 && touched.no_polisi2
                                  ? "ring-2 ring-rose-500"
                                  : ""
                              }`}
                              placeholder={isInspectOpen ? "****" : "1234"}
                              onChange={(e) => {
                                const value = e.target.value.replace(
                                  /[^0-9]/g,
                                  "",
                                );
                                void setFieldValue("no_polisi2", value);
                                if (value === "") {
                                  input1Ref.current?.focus();
                                } else if (value.length === 4) {
                                  input3Ref.current?.focus();
                                }
                              }}
                            />
                          )}
                        </Field>

                        <Field name="no_polisi3">
                          {({ field }: FieldProps<string>) => (
                            <input
                              {...field}
                              id="no_polisi3"
                              maxLength={3}
                              ref={input3Ref}
                              readOnly={isInspectOpen}
                              aria-label="Seri huruf akhir pelat nomor (1-3 huruf, contoh XYZ)"
                              className={`w-[35%] rounded-lg bg-transparent py-1 text-center text-3xl font-black uppercase tracking-wider focus-visible:ring-2 focus-visible:ring-blue-600 sm:text-5xl ${pColor.input} ${
                                errors.no_polisi3 && touched.no_polisi3
                                  ? "ring-2 ring-rose-500"
                                  : ""
                              }`}
                              placeholder={isInspectOpen ? "***" : "XYZ"}
                              onChange={(e) => {
                                const value = e.target.value
                                  .toUpperCase()
                                  .replace(/[^A-Z]/g, "");
                                void setFieldValue("no_polisi3", value);
                                if (value === "") {
                                  input2Ref.current?.focus();
                                }
                              }}
                            />
                          )}
                        </Field>
                      </div>
                      <div
                        className={`flex justify-center border-t py-1 text-center ${pColor.footer}`}
                      >
                        <span className="text-[11px] font-bold tracking-widest">
                          KORLANTAS POLRI
                        </span>
                      </div>
                    </div>

                    {((errors.no_polisi1 && touched.no_polisi1) ||
                      (errors.no_polisi2 && touched.no_polisi2) ||
                      (errors.no_polisi3 && touched.no_polisi3)) && (
                      <p
                        role="alert"
                        className="text-center text-xs font-semibold text-rose-700 dark:text-rose-300"
                      >
                        Lengkapi seluruh bagian nomor polisi (kode wilayah,
                        angka, dan seri huruf).
                      </p>
                    )}
                  </fieldset>

                  <fieldset className="space-y-3">
                    <legend className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                      Jenis TNKB
                    </legend>
                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                      {optionsDataProgresif.map((option) => {
                        const isSelected = values.kd_plat === option.value;
                        return (
                          <button
                            type="button"
                            key={option.value}
                            aria-pressed={isSelected}
                            onClick={() =>
                              void setFieldValue("kd_plat", option.value)
                            }
                            className={`flex min-h-11 items-center justify-center rounded-xl border-2 px-3 py-2.5 text-xs font-bold transition ${
                              isSelected
                                ? "border-blue-700 bg-blue-50 text-blue-800 dark:border-blue-400 dark:bg-blue-950/50 dark:text-blue-200"
                                : "border-slate-200 bg-white text-slate-700 hover:border-slate-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                            }`}
                          >
                            {option.label}
                          </button>
                        );
                      })}
                    </div>
                  </fieldset>
                </div>

                <div className="flex flex-col-reverse items-center gap-3 border-t border-slate-200 bg-slate-50 px-5 py-4 dark:border-slate-700 dark:bg-slate-800/50 sm:flex-row sm:justify-between sm:px-8">
                  <Link
                    to="/"
                    className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 text-sm font-bold text-slate-800 transition hover:bg-slate-100 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700 sm:w-auto"
                  >
                    <FiArrowLeft aria-hidden="true" />
                    Kembali
                  </Link>

                  <button
                    type="submit"
                    disabled={
                      isSubmitting ||
                      !values.no_polisi1 ||
                      !values.no_polisi2 ||
                      !values.no_polisi3 ||
                      isInspectOpen
                    }
                    className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-blue-700 px-6 text-sm font-bold text-white transition hover:bg-blue-800 disabled:opacity-50 sm:w-auto"
                  >
                    {isSubmitting ? (
                      <>
                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                        Memproses...
                      </>
                    ) : (
                      "Cari Data Kendaraan"
                    )}
                  </button>
                </div>
              </div>
            </Form>
          );
        }}
      </Formik>
    </div>
  );
};

export default CekPajakKendaraanPage;
