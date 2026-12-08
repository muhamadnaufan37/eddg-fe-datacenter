import { useEffect, useState } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import { useNavigate } from "react-router-dom";
import { FiAlertCircle, FiInfo } from "react-icons/fi";

import {
  PhotoField,
  PrimeInputText,
  PrimeSelect,
  StepperHeader,
} from "../../../components/forms/FormFields";
import {
  fetchDaerahReference,
  fetchDesaReference,
  fetchKelompokReference,
  submitCaiRegistration,
} from "../../../services/dataCenter";
import { showToast } from "../../../services/toast";
import { useZiswafCompletion } from "../../../contexts/ZiswafCompletionContext";
import Breadcrumb from "../../../components/ui/Breadcrumb";
import ConfirmDialog from "../../../components/ui/ConfirmDialog";
import ImageLightbox from "../../../components/ui/ImageLightbox";
import { usePageTitle } from "../../../hooks/usePageTitle";

const CAI_REGISTRATION_DEADLINE_MS = new Date(
  "2026-07-12T18:00:00+07:00",
).getTime();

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

type CaiFormValues = {
  nama_lengkap: string;
  tgl_lahir: string;
  jenis_kelamin: string;
  utusan: string;
  tmpt_daerah: string;
  tmpt_desa: string;
  tmpt_kelompok: string;
  size_tshirt: string;
  img: File | null;
};

interface ReactSelectOption {
  label: string;
  value: string;
}

const steps = ["Data Utama", "Lokasi & Foto"];

const jenisKelaminOptions: ReactSelectOption[] = [
  { label: "LAKI-LAKI", value: "LAKI-LAKI" },
  { label: "PEREMPUAN", value: "PEREMPUAN" },
];

const utusanOptions: ReactSelectOption[] = [
  // { label: "Keimaman / 4S", value: "pengurus" },
  // { label: "Organisasi", value: "organisasi" },
  // { label: "MT", value: "mt" },
  // { label: "Panitia / PPG", value: "panitia" },
  // { label: "Utusan Desa", value: "desa" },
  // { label: "Utusan Kelompok", value: "kelompok" },
  // { label: "Pondok", value: "pondok" },
  { label: "Asrama CAI MUMI", value: "asrama-mumi" },
];

// const tshirtOptions: ReactSelectOption[] = [
//   { label: "S", value: "S" },
//   { label: "M", value: "M" },
//   { label: "L", value: "L" },
//   { label: "XL", value: "XL" },
//   { label: "2XL", value: "2XL" },
//   { label: "3XL", value: "3XL" },
//   { label: "4XL", value: "4XL" },
// ];

const locationUtusanValues = {
  desa: "desa",
  kelompok: "kelompok",
  pengurus: "pengurus",
  pondok: "pondok",
  panitia: "panitia",
  mt: "mt",
  organisasi: "organisasi",
  asrama_mumi: "asrama-mumi",
} as const;

const baseImageSchema = Yup.mixed<File>()
  .required("Foto wajib diunggah")
  .test("fileType", "Foto harus berupa gambar", (file) => {
    if (!file) return false;
    return file instanceof File && file.type.startsWith("image/");
  })
  .test("fileSize", "Ukuran foto maksimal 5 MB", (file) => {
    if (!file) return false;
    return file instanceof File && file.size <= 5 * 1024 * 1024;
  });

const isUtusan = (
  value: string,
  expected: keyof typeof locationUtusanValues,
) => {
  return value === locationUtusanValues[expected];
};

const requiresAllLocations = (value: string) => {
  return [
    locationUtusanValues.mt,
    locationUtusanValues.asrama_mumi,
    locationUtusanValues.pengurus,
    locationUtusanValues.pondok,
    locationUtusanValues.panitia,
  ].includes(value as (typeof locationUtusanValues)["pengurus"]);
};

const stepSchemas = [
  Yup.object({
    nama_lengkap: Yup.string().required("Nama lengkap wajib diisi"),
    tgl_lahir: Yup.string().required("Tanggal lahir wajib diisi"),
    jenis_kelamin: Yup.string().required("Jenis kelamin wajib dipilih"),
    utusan: Yup.string().required("Utusan wajib dipilih"),
  }),
  Yup.object({
    // size_tshirt: Yup.string().required("Ukuran baju wajib dipilih"),
    tmpt_daerah: Yup.string().required("Tempat daerah wajib diisi"),
    tmpt_desa: Yup.string().when("utusan", {
      is: (value: string) =>
        isUtusan(value, "desa") || requiresAllLocations(value),
      then: (schema) => schema.required("Tempat desa wajib diisi"),
      otherwise: (schema) => schema.notRequired(),
    }),
    tmpt_kelompok: Yup.string().when("utusan", {
      is: (value: string) =>
        isUtusan(value, "kelompok") || requiresAllLocations(value),
      then: (schema) => schema.required("Tempat kelompok wajib diisi"),
      otherwise: (schema) => schema.notRequired(),
    }),
    img: baseImageSchema,
  }),
];

const CaiRegistrationPage = () => {
  const navigate = useNavigate();
  const { showZiswafCompletion } = useZiswafCompletion();
  const [activeStep, setActiveStep] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoadingDaerah, setIsLoadingDaerah] = useState(true);
  const [isLoadingDesa, setIsLoadingDesa] = useState(false);
  const [isLoadingKelompok, setIsLoadingKelompok] = useState(false);
  const [daerahOptions, setDaerahOptions] = useState<ReactSelectOption[]>([]);
  const [desaOptions, setDesaOptions] = useState<ReactSelectOption[]>([]);
  const [kelompokOptions, setKelompokOptions] = useState<ReactSelectOption[]>(
    [],
  );
  const [isImagePreviewOpen, setIsImagePreviewOpen] = useState(false);
  const [timeLeft, setTimeLeft] = useState("");

  const formik = useFormik<CaiFormValues>({
    initialValues: {
      nama_lengkap: "",
      tgl_lahir: "",
      jenis_kelamin: "",
      utusan: "",
      tmpt_daerah: "",
      tmpt_desa: "",
      tmpt_kelompok: "",
      size_tshirt: "",
      img: null,
    },
    validateOnBlur: true,
    validateOnChange: false,
    validationSchema: stepSchemas[activeStep],
    onSubmit: async (values, helpers) => {
      try {
        setIsSubmitting(true);

        if (!values.img) {
          throw new Error("Foto wajib diunggah");
        }

        const registrationDeadline = new Date("2026-07-12T18:00:00+07:00");

        if (new Date() > registrationDeadline) {
          showToast(
            "warn",
            "Pendaftaran Ditutup",
            "Pendaftaran peserta telah ditutup pada tanggal 05 Juli 2026 pukul 18:00 WIB.",
          );
          return;
        }

        const response = await submitCaiRegistration({
          nama_lengkap: values.nama_lengkap,
          tgl_lahir: values.tgl_lahir,
          jenis_kelamin: values.jenis_kelamin,
          utusan: values.utusan,
          tmpt_daerah: values.tmpt_daerah,
          tmpt_desa: values.tmpt_desa,
          tmpt_kelompok: values.tmpt_kelompok,
          size_tshirt: values.size_tshirt,
          img: values.img,
        });

        const nextUuid =
          response?.data?.uuid ??
          response?.data?.kodeUuid ??
          response?.data?.kode_cari_data;

        showToast(
          "success",
          "Berhasil",
          response?.message ?? "Registrasi CAI berhasil disimpan.",
        );
        showZiswafCompletion(
          "Registrasi CAI Selesai",
          "Pendaftaran CAI telah berhasil disimpan. Salurkan zakat, infaq, atau sedekah melalui ZISWAF Digital.",
        );
        helpers.resetForm();
        setActiveStep(0);

        if (nextUuid) {
          navigate(`/digital-data/cai/search/${nextUuid}`);
        }
      } catch (error: unknown) {
        showToast(
          "error",
          "Gagal",
          getErrorMessage(error, "Gagal registrasi CAI."),
        );
      } finally {
        setIsSubmitting(false);
      }
    },
  });

  const { setFieldValue } = formik;
  const { tmpt_daerah, tmpt_desa, tmpt_kelompok, utusan } = formik.values;
  const [showLeaveConfirm, setShowLeaveConfirm] = useState(false);

  usePageTitle("Registrasi CAI");

  useEffect(() => {
    const loadDaerah = async () => {
      try {
        setIsLoadingDaerah(true);
        const options = await fetchDaerahReference();
        setDaerahOptions(options);
      } catch {
        showToast("error", "Gagal", "Gagal memuat referensi daerah.");
      } finally {
        setIsLoadingDaerah(false);
      }
    };

    void loadDaerah();
  }, []);

  useEffect(() => {
    if (tmpt_daerah) {
      return;
    }

    setDesaOptions([]);
    setKelompokOptions([]);

    if (tmpt_desa) {
      void setFieldValue("tmpt_desa", "", false);
    }

    if (tmpt_kelompok) {
      void setFieldValue("tmpt_kelompok", "", false);
    }
  }, [setFieldValue, tmpt_daerah, tmpt_desa, tmpt_kelompok]);

  useEffect(() => {
    const loadDesa = async () => {
      if (!tmpt_daerah) {
        return;
      }

      try {
        setIsLoadingDesa(true);
        const options = await fetchDesaReference(tmpt_daerah);
        setDesaOptions(options);
      } catch {
        showToast("error", "Gagal", "Gagal memuat referensi desa.");
      } finally {
        setIsLoadingDesa(false);
      }
    };

    void loadDesa();
  }, [tmpt_daerah]);

  useEffect(() => {
    if (tmpt_desa) {
      return;
    }

    setKelompokOptions([]);

    if (tmpt_kelompok) {
      void setFieldValue("tmpt_kelompok", "", false);
    }
  }, [setFieldValue, tmpt_desa, tmpt_kelompok]);

  useEffect(() => {
    const loadKelompok = async () => {
      if (!tmpt_desa) {
        return;
      }

      try {
        setIsLoadingKelompok(true);
        const options = await fetchKelompokReference(tmpt_desa);
        setKelompokOptions(options);
      } catch {
        showToast("error", "Gagal", "Gagal memuat referensi kelompok.");
      } finally {
        setIsLoadingKelompok(false);
      }
    };

    void loadKelompok();
  }, [tmpt_desa]);

  useEffect(() => {
    if (!utusan) {
      return;
    }

    void setFieldValue("tmpt_daerah", "", false);
    void setFieldValue("tmpt_desa", "", false);
    void setFieldValue("tmpt_kelompok", "", false);
    setDesaOptions([]);
    setKelompokOptions([]);
  }, [setFieldValue, utusan]);

  useEffect(() => {
    const interval = window.setInterval(() => {
      const diff = CAI_REGISTRATION_DEADLINE_MS - Date.now();

      if (diff <= 0) {
        setTimeLeft("Pendaftaran telah ditutup");
        window.clearInterval(interval);
        return;
      }

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor(
        (diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60),
      );
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

      setTimeLeft(`${days} hari ${hours} jam ${minutes} menit`);
    }, 1000);

    return () => window.clearInterval(interval);
  }, []);

  const handleNext = async () => {
    const schema = stepSchemas[activeStep];

    try {
      await schema.validate(formik.values, { abortEarly: false });
      setActiveStep((current) => Math.min(current + 1, steps.length - 1));
    } catch (validationError) {
      if (validationError instanceof Yup.ValidationError) {
        validationError.inner.forEach((item) => {
          if (item.path) {
            formik.setFieldTouched(item.path, true, false);
          }
        });
      }
      showToast("warn", "Peringatan", "Lengkapi dulu data pada step ini.");
    }
  };

  // const btnImgSize = () => {
  //   return (
  //     <>
  //       <div className="flex gap-2 items-center mt-2 text-sm text-slate-600 dark:text-slate-400">
  //         <div>Pastika sebelum memilih ukuran baju, lihat panduan ukuran:</div>
  //         <button
  //           type="button"
  //           onClick={() => setIsImagePreviewOpen(true)}
  //           className="bg-sky-600 px-3 py-1 text-xs font-semibold text-white rounded-lg transition hover:bg-sky-700"
  //         >
  //           T-Shirt Size Guide
  //         </button>
  //       </div>
  //     </>
  //   );
  // };

  const isRegistrationClosed = Date.now() > CAI_REGISTRATION_DEADLINE_MS;

  const handleBack = () => {
    if (formik.dirty && !isSubmitting) {
      setShowLeaveConfirm(true);
      return;
    }
    navigate("/digital-data/cai");
  };

  return (
    <>
      <ImageLightbox
        isOpen={isImagePreviewOpen}
        src="/size-jersey.jpeg"
        alt="Panduan ukuran kaos peserta CAI"
        caption="Panduan Ukuran Kaos"
        onClose={() => setIsImagePreviewOpen(false)}
      />

      <div className="w-full space-y-6">
        <Breadcrumb
          items={[
            { label: "Beranda", to: "/" },
            { label: "Menu CAI", to: "/digital-data/cai" },
            { label: "Registrasi CAI" },
          ]}
        />
        <StepperHeader
          title="Registrasi CAI"
          description="Form registrasi CAI dibuat bertahap agar lebih nyaman di perangkat mobile dan desktop. Semua input wajib diisi sesuai aturan utusan yang dipilih."
          steps={steps}
          activeStep={activeStep}
        />
        <div
          className={`mb-4 rounded-2xl border p-4 ${
            isRegistrationClosed
              ? "border-rose-200 bg-rose-50 text-rose-900 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-100"
              : "border-blue-200 bg-blue-50 text-blue-900 dark:border-blue-900/60 dark:bg-blue-950/30 dark:text-blue-100"
          }`}
        >
          <div className="flex items-start gap-3">
            <span className="mt-0.5 shrink-0">
              {isRegistrationClosed ? (
                <FiAlertCircle aria-hidden="true" className="h-5 w-5 text-rose-700 dark:text-rose-300" />
              ) : (
                <FiInfo aria-hidden="true" className="h-5 w-5 text-blue-700 dark:text-blue-300" />
              )}
            </span>

            <div>
              <h3 className="font-bold">
                {isRegistrationClosed
                  ? "Pendaftaran Telah Ditutup"
                  : "Informasi Pendaftaran Untuk Muda-Mudi CAI Usia SMA/SMK kelas 3 keatas"}
              </h3>

              <p className="mt-1 text-sm">
                {isRegistrationClosed
                  ? "Pendaftaran peserta telah ditutup pada tanggal 12 Juli 2026 pukul 18:00 WIB."
                  : "Pendaftaran peserta akan ditutup pada tanggal 12 Juli 2026 pukul 18:00 WIB. Pastikan seluruh data telah diisi dengan benar sebelum mengirimkan formulir."}
              </p>
              {!isRegistrationClosed && (
                <div className="mt-2 text-sm font-semibold">
                  Sisa waktu pendaftaran: {timeLeft}
                </div>
              )}
            </div>
          </div>
        </div>

        <form
          onSubmit={formik.handleSubmit}
          className="space-y-6 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900 sm:p-6"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              {steps[activeStep]}
            </h2>
            <button
              type="button"
              onClick={handleBack}
              className="min-h-11 rounded-xl border border-slate-300 px-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              ← Kembali
            </button>
          </div>

          {activeStep === 0 ? (
            <div className="grid gap-4 md:grid-cols-2">
              <PrimeInputText
                label="Nama lengkap"
                name="nama_lengkap"
                formik={formik}
                required
                placeholder="Masukkan nama lengkap"
              />
              <PrimeInputText
                label="Tanggal lahir"
                name="tgl_lahir"
                formik={formik}
                required
                type="date"
              />
              <PrimeSelect
                label="Jenis kelamin"
                name="jenis_kelamin"
                formik={formik}
                required
                options={jenisKelaminOptions}
              />
              <PrimeSelect
                label="Utusan"
                name="utusan"
                formik={formik}
                required
                options={utusanOptions}
              />
            </div>
          ) : (
            <>
              <div className="flex flex-col gap-4">
                {/* <PrimeSelect
                  label="Ukuran Baju"
                  name="size_tshirt"
                  formik={formik}
                  required
                  options={tshirtOptions}
                  helperText={btnImgSize()}
                /> */}
                <div className="grid gap-4 md:grid-cols-3">
                  {(requiresAllLocations(formik.values.utusan) ||
                    isUtusan(formik.values.utusan, "desa") ||
                    isUtusan(formik.values.utusan, "kelompok") ||
                    isUtusan(formik.values.utusan, "pengurus") ||
                    isUtusan(formik.values.utusan, "pondok") ||
                    isUtusan(formik.values.utusan, "panitia")) && (
                    <PrimeSelect
                      label="Tempat daerah"
                      name="tmpt_daerah"
                      formik={formik}
                      required={requiresAllLocations(formik.values.utusan)}
                      options={daerahOptions}
                      isLoading={isLoadingDaerah}
                      placeholder={
                        isLoadingDaerah ? "Memuat data..." : "Pilih daerah"
                      }
                      helperText="Dipakai untuk memuat referensi desa."
                    />
                  )}
                  {(formik.values.utusan === "desa" ||
                    formik.values.utusan === "kelompok" ||
                    requiresAllLocations(formik.values.utusan)) && (
                    <PrimeSelect
                      label="Tempat desa"
                      name="tmpt_desa"
                      formik={formik}
                      required={
                        formik.values.utusan === "desa" ||
                        requiresAllLocations(formik.values.utusan)
                      }
                      options={desaOptions}
                      isLoading={isLoadingDesa}
                      placeholder={
                        formik.values.tmpt_daerah
                          ? isLoadingDesa
                            ? "Memuat data..."
                            : "Pilih desa"
                          : "Pilih daerah dulu"
                      }
                      helperText="Dipakai untuk memuat referensi kelompok."
                      disabled={!formik.values.tmpt_daerah}
                    />
                  )}
                  {(formik.values.utusan === "kelompok" ||
                    requiresAllLocations(formik.values.utusan)) && (
                    <PrimeSelect
                      label="Tempat kelompok"
                      name="tmpt_kelompok"
                      formik={formik}
                      required={
                        formik.values.utusan === "kelompok" ||
                        requiresAllLocations(formik.values.utusan)
                      }
                      options={kelompokOptions}
                      isLoading={isLoadingKelompok}
                      placeholder={
                        formik.values.tmpt_desa
                          ? isLoadingKelompok
                            ? "Memuat data..."
                            : "Pilih kelompok"
                          : "Pilih desa dulu"
                      }
                      helperText="Dipakai untuk melengkapi data lokasi."
                      disabled={!formik.values.tmpt_desa}
                    />
                  )}

                  <div className="md:col-span-3">
                    <PhotoField
                      label="Foto"
                      name="img"
                      formik={formik}
                      required
                      helperText="Unggah foto saja, ukuran maksimal 5 MB."
                    />
                  </div>
                </div>
              </div>
            </>
          )}

          <div className="mt-6 flex flex-col gap-3 border-t border-slate-200 pt-5 sm:flex-row sm:items-center sm:justify-between dark:border-slate-700">
            <button
              type="button"
              onClick={() =>
                setActiveStep((current) => Math.max(current - 1, 0))
              }
              disabled={activeStep === 0 || isSubmitting}
              className="rounded-2xl border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 transition disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-600 dark:text-slate-200"
            >
              Kembali
            </button>

            {activeStep === steps.length - 1 ? (
              <button
                type="submit"
                disabled={isSubmitting || isRegistrationClosed}
                className="rounded-2xl bg-sky-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-sky-700 disabled:cursor-not-allowed disabled:bg-slate-400 disabled:opacity-70"
              >
                {isRegistrationClosed
                  ? "Pendaftaran Ditutup"
                  : isSubmitting
                    ? "Menyimpan..."
                    : "Simpan Registrasi"}
              </button>
            ) : (
              <button
                type="button"
                onClick={handleNext}
                disabled={isRegistrationClosed}
                className="rounded-2xl bg-sky-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-sky-700 disabled:cursor-not-allowed disabled:bg-slate-400 disabled:opacity-70"
              >
                {isRegistrationClosed ? "Pendaftaran Ditutup" : "Lanjut"}
              </button>
            )}
          </div>
        </form>
      </div>

      <ConfirmDialog
        isOpen={showLeaveConfirm}
        title="Keluar dari registrasi CAI?"
        description="Data pendaftaran yang sudah Anda isi belum disimpan dan akan hilang jika keluar sekarang."
        confirmLabel="Ya, keluar"
        cancelLabel="Lanjut mengisi"
        onConfirm={() => navigate("/digital-data/cai")}
        onCancel={() => setShowLeaveConfirm(false)}
      />
    </>
  );
};

export default CaiRegistrationPage;
