import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Toast } from "primereact/toast";
import axios from "axios";

import {
  FiArrowLeft,
  FiCalendar,
  FiCreditCard,
  FiMapPin,
  FiTruck,
} from "react-icons/fi";
import HitungTagihanModal from "./cekbyrkedepan";
import { axiosServices } from "../../../../services/axios";
import { useInspectContext } from "../../../../contexts/InspectContext";
import Breadcrumb from "../../../../components/ui/Breadcrumb";
import { usePageTitle } from "../../../../hooks/usePageTitle";

type TaxComputation = Record<string, string | number | null | undefined>;

interface VehicleData {
  no_polisi1?: string;
  no_polisi2?: string;
  no_polisi3?: string;
  nm_merek_kb?: string;
  nm_model_kb?: string;
  nm_jenis_kb?: string;
  th_buatan?: string | number;
  warna_kb?: string;
  isi_silinder?: string | number;
  nm_bbm?: string;
  no_rangka?: string;
  no_mesin?: string;
  tg_proses_tetap?: string;
  tg_akhir_pajak?: string;
  tg_akhir_stnk?: string;
  nm_wil?: string;
  nm_wiluppd?: string;
  milik_ke?: number;
  data_hitung_pajak?: TaxComputation;
  [key: string]: unknown;
}

interface SambaraLocationState {
  detailData?: {
    success?: boolean;
    message?: string;
    data?: {
      success?: boolean;
      message?: string;
      data?: VehicleData;
    };
  };
  values?: {
    no_polisi1?: string;
    no_polisi2?: string;
    no_polisi3?: string;
    kd_plat?: string;
  };
}

interface BayarKedepanData {
  data?: {
    is_bisa_bayar_kedepan?: boolean;
    tg_akhir_pajak?: string;
    tg_akhir_pajak_selanjutnya?: string;
  };
  [key: string]: unknown;
}

const numberToBahasa = (num: number): string => {
  const words: { [key: number]: string } = {
    1: "SATU",
    2: "DUA",
    3: "TIGA",
    4: "EMPAT",
    5: "LIMA",
    6: "ENAM",
    7: "TUJUH",
    8: "DELAPAN",
    9: "SEMBILAN",
    10: "SEPULUH",
  };

  return words[num] || "";
};

const formatCurrency = (value: number) =>
  `Rp ${Number(value || 0).toLocaleString("id-ID")}`;

const sumFields = (data: TaxComputation | undefined, prefix: string) =>
  Array.from({ length: 6 }).reduce<number>(
    (sum, _, i) => sum + Number(data?.[`${prefix}${i}`] || 0),
    0,
  );

const InfoCard = ({
  title,
  icon,
  children,
}: {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) => (
  <div className="rounded-2xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900">
    <div className="flex items-center gap-3 border-b border-slate-200 p-5 dark:border-slate-700">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-700 dark:bg-slate-800 dark:text-blue-300">
        {icon}
      </div>

      <h2 className="text-sm font-bold text-slate-900 dark:text-white sm:text-base">
        {title}
      </h2>
    </div>

    <div className="p-5">{children}</div>
  </div>
);

const DetailRow = ({
  label,
  value,
}: {
  label: string;
  value: React.ReactNode;
}) => (
  <div className="flex flex-col gap-1">
    <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
      {label}
    </span>

    <span className="text-sm font-semibold text-slate-900 dark:text-white">
      {value || "-"}
    </span>
  </div>
);

const RouteStatePanel = ({
  title,
  description,
}: {
  title: string;
  description: string;
}) => (
  <div className="flex min-h-[60vh] items-center justify-center px-4 py-10">
    <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white/95 p-6 text-center shadow-xl backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/95 sm:p-8">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-100 text-sky-600 dark:bg-slate-800 dark:text-cyan-400">
        <FiMapPin size={22} />
      </div>

      <h1 className="mt-5 text-2xl font-black text-slate-900 dark:text-white">
        {title}
      </h1>

      <p className="mt-3 text-sm leading-6 text-slate-500 dark:text-slate-300">
        {description}
      </p>

      <div className="mt-6 flex items-center justify-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-slate-400 dark:text-slate-500">
        <span className="h-2 w-2 animate-pulse rounded-full bg-sky-500" />
        Mengalihkan halaman
      </div>
    </div>
  </div>
);

export default function ResultInfoPajakKendaraan() {
  usePageTitle("Hasil Cek Pajak Kendaraan");

  const toastRef = useRef<Toast>(null);
  const navigate = useNavigate();
  const location = useLocation();

  const dataBalikan = (location.state || {}) as SambaraLocationState;
  const detailData = dataBalikan.detailData;
  const isAllowedResult = Boolean(
    detailData &&
      detailData.success !== false &&
      detailData.data?.success !== false,
  );
  const routeState = isAllowedResult ? "ready" : "redirecting";

  useEffect(() => {
    if (isAllowedResult) return;

    const redirectTimer = window.setTimeout(() => {
      navigate("/digital-data/sambara/cek-pajak-kendaraan", {
        replace: true,
      });
    }, 0);

    return () => window.clearTimeout(redirectTimer);
  }, [isAllowedResult, navigate]);

  const vehicle = detailData?.data?.data;
  const pajak = vehicle?.data_hitung_pajak;

  const { isInspectOpen } = useInspectContext();

  const renderVal = (val: unknown) =>
    isInspectOpen ? (
      <span className="text-sm italic text-rose-700 dark:text-rose-400">
        [Disamarkan saat inspeksi]
      </span>
    ) : (
      <span className="text-sm font-semibold text-slate-900 dark:text-white">
        {val !== null && val !== undefined && val !== "" ? String(val) : "-"}
      </span>
    );

  const biayaList = [
    { label: "PKB Pokok", value: sumFields(pajak, "bea_pkb_pok") },
    { label: "PKB Denda", value: sumFields(pajak, "bea_pkb_den") },
    { label: "SWDKLLJ Pokok", value: sumFields(pajak, "bea_swdkllj_pok") },
    { label: "SWDKLLJ Denda", value: sumFields(pajak, "bea_swdkllj_den") },
    { label: "Opsen PKB Pokok", value: sumFields(pajak, "bea_pkb_ops") },
    { label: "Opsen PKB Denda", value: sumFields(pajak, "bea_pkb_ops_den") },
    { label: "PNBP STNK", value: pajak?.bea_adm_stnk || 0 },
    { label: "PNBP TNKB", value: pajak?.bea_adm_tnkb || 0 },
  ];

  const hasFetchedRef = useRef(false);
  const [open, setOpen] = useState(false);
  const [dataByrKeDepan, setDataByrKeDepan] =
    useState<BayarKedepanData | null>(null);

  const tglHariIni = new Intl.DateTimeFormat("en-CA").format(new Date());

  const totalBayar = [
    "bea_pkb_pok0",
    "bea_pkb_pok1",
    "bea_pkb_pok2",
    "bea_pkb_pok3",
    "bea_pkb_pok4",
    "bea_pkb_pok5",
    "bea_pkb_den0",
    "bea_pkb_den1",
    "bea_pkb_den2",
    "bea_pkb_den3",
    "bea_pkb_den4",
    "bea_pkb_den5",
    "bea_swdkllj_pok0",
    "bea_swdkllj_pok1",
    "bea_swdkllj_pok2",
    "bea_swdkllj_pok3",
    "bea_swdkllj_pok4",
    "bea_swdkllj_pok5",
    "bea_swdkllj_den0",
    "bea_swdkllj_den1",
    "bea_swdkllj_den2",
    "bea_swdkllj_den3",
    "bea_swdkllj_den4",
    "bea_swdkllj_den5",
    "bea_adm_stnk",
    "bea_adm_tnkb",
    "bea_pkb_ops0",
    "bea_pkb_ops1",
    "bea_pkb_ops2",
    "bea_pkb_ops3",
    "bea_pkb_ops4",
    "bea_pkb_ops5",
    "bea_pkb_ops_den0",
    "bea_pkb_ops_den1",
    "bea_pkb_ops_den2",
    "bea_pkb_ops_den3",
    "bea_pkb_ops_den4",
    "bea_pkb_ops_den5",
  ].reduce((total, key) => {
    const value = Number(detailData?.data?.data?.data_hitung_pajak?.[key] || 0);
    return total + value;
  }, 0);

  const tgAkhirPajak = vehicle?.tg_akhir_pajak;

  const reSubmitInfoPkb = async () => {
    try {
      const response = await axiosServices().post(
        `/api/v1/data_center/sambara/info-pajak`,
        {
          objek_pajak_no_polisi1: dataBalikan.values?.no_polisi1,
          objek_pajak_no_polisi2: dataBalikan.values?.no_polisi2,
          objek_pajak_no_polisi3: dataBalikan.values?.no_polisi3,
          objek_pajak_kd_plat: dataBalikan.values?.kd_plat,
          bayar_kedepan:
            dataByrKeDepan?.data?.is_bisa_bayar_kedepan === true ? "Y" : "",
        },
      );

      const result = response.data;
      const isValidResult =
        result?.success !== false && result?.data?.success !== false;

      const updatedDetailData = {
        ...result,
        data: {
          ...result.data,
          tg_akhir_pajak:
            result.data?.data?.data_hitung_pajak?.tg_akhir_pajak_baru ??
            result.data?.data?.tg_akhir_pajak,
        },
      };

      if (isValidResult) {
        navigate(`/digital-data/sambara/cek-pajak-kendaraan/result`, {
          state: { detailData: updatedDetailData, values: dataBalikan.values },
          replace: true,
        });
        setOpen(false);
      } else {
        toastRef.current?.show({
          severity: "error",
          summary: "Gagal",
          detail: result?.message || "Terjadi kesalahan saat mengirim data.",
          life: 3000,
        });
      }
    } catch (error: unknown) {
      const detail = axios.isAxiosError<{ message?: string }>(error)
        ? error.response?.data?.message || error.message || "Terjadi kesalahan"
        : error instanceof Error
          ? error.message
          : "Terjadi kesalahan";
      toastRef.current?.show({
        severity: "error",
        summary: "Error",
        detail,
        life: 3000,
      });
    }
  };

  const milikKe = vehicle?.milik_ke;
  const milikKeFormatted = milikKe
    ? `${milikKe} (${numberToBahasa(milikKe).trim()})`
    : "";

  const invoiceMeta = [
    {
      label: "Tanggal Proses",
      value: renderVal(vehicle?.tg_proses_tetap),
    },
    {
      label: "Masa Berlaku Pajak",
      value: renderVal(
        `${vehicle?.tg_akhir_pajak ?? "-"} - ${vehicle?.data_hitung_pajak?.tg_akhir_pajak_baru ?? "N/A"}`,
      ),
    },
    {
      label: "Masa Berlaku STNK",
      value: renderVal(
        `${vehicle?.tg_akhir_stnk ?? "-"} - ${vehicle?.data_hitung_pajak?.tg_akhir_stnk_baru ?? "N/A"}`,
      ),
    },
    {
      label: "Wilayah",
      value: renderVal(vehicle?.nm_wil),
    },
  ];

  useEffect(() => {
    if (routeState !== "ready" || hasFetchedRef.current) {
      return;
    }
    hasFetchedRef.current = true;

    let cancelled = false;
    const loadBayarKeDepan = async () => {
      try {
        const response = await axiosServices().post(
          `/api/v1/data_center/sambara/cek-bayar-kedepan?tg_proses_tetap=${tglHariIni}&tg_akhir_pajak=${tgAkhirPajak ?? ""}`,
        );
        if (cancelled) return;
        const payload = response.data.data as BayarKedepanData;
        setDataByrKeDepan(payload);

        if (payload?.data?.is_bisa_bayar_kedepan) {
          setOpen(true);
        }
      } catch (error: unknown) {
        if (cancelled) return;
        if (axios.isAxiosError<{ message?: string; error?: string }>(error)) {
          if (error.response?.data) {
            setDataByrKeDepan(error.response.data as unknown as BayarKedepanData);
          }
          toastRef.current?.show({
            severity: "error",
            summary: "Error",
            detail:
              error.response?.data?.message ||
              error.response?.data?.error ||
              "Terjadi kesalahan",
            life: 3000,
          });
        }
      }
    };

    void loadBayarKeDepan();

    return () => {
      cancelled = true;
    };
  }, [routeState, tgAkhirPajak, tglHariIni]);

  return (
    <>
      <Toast ref={toastRef} />

      {routeState !== "ready" ? (
        routeState === "redirecting" ? (
          <RouteStatePanel
            title="Data invoice tidak tersedia"
            description="Halaman result tidak bisa dibuka tanpa data cek pajak yang valid. Anda akan diarahkan kembali ke halaman pencarian."
          />
        ) : (
          <RouteStatePanel
            title="Memuat invoice"
            description="Menyiapkan detail pembayaran dan memverifikasi data hasil cek Sambara."
          />
        )
      ) : (
        <div className="mx-auto flex max-w-7xl flex-col gap-6">
          <Breadcrumb
            items={[
              { label: "Beranda", to: "/" },
              {
                label: "Cek Pajak Kendaraan",
                to: "/digital-data/sambara/cek-pajak-kendaraan",
              },
              { label: "Hasil Tagihan" },
            ]}
          />

          <div className="rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white sm:p-8">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <div className="space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-blue-700 dark:text-blue-300">
                  Invoice Pajak Kendaraan
                </p>

                <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
                  {isInspectOpen
                    ? "[Disamarkan saat inspeksi]"
                    : `${vehicle?.no_polisi1 ?? ""} ${vehicle?.no_polisi2 ?? ""} ${vehicle?.no_polisi3 ?? ""}`}
                </h1>
                <p className="max-w-2xl text-sm font-medium text-slate-600 dark:text-slate-300">
                  {isInspectOpen
                    ? "[Disamarkan saat inspeksi]"
                    : `${vehicle?.nm_merek_kb ?? ""} · ${vehicle?.nm_model_kb ?? ""}`}
                </p>
              </div>

              <div className="grid gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800/60 sm:min-w-[300px] sm:grid-cols-2">
                <div>
                  <div className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                    Status
                  </div>
                  <div className="mt-1.5 inline-flex rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-900 dark:bg-emerald-900/40 dark:text-emerald-200">
                    Data berhasil diproses
                  </div>
                </div>

                <div>
                  <div className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                    Total Pembayaran
                  </div>
                  <div className="mt-1 text-xl font-extrabold tracking-tight sm:text-2xl">
                    {isInspectOpen ? (
                      <span className="text-sm italic text-slate-600 dark:text-slate-300">
                        [Disamarkan]
                      </span>
                    ) : (
                      formatCurrency(totalBayar)
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="grid gap-6 xl:grid-cols-[minmax(0,1.45fr)_minmax(340px,0.85fr)]">
            <div className="flex flex-col gap-6">
              <InfoCard
                title="Ringkasan Kendaraan"
                icon={<FiTruck size={20} />}
              >
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                  <DetailRow
                    label="Merk"
                    value={renderVal(vehicle?.nm_merek_kb)}
                  />
                  <DetailRow
                    label="Model"
                    value={renderVal(vehicle?.nm_model_kb)}
                  />
                  <DetailRow
                    label="Warna"
                    value={renderVal(vehicle?.warna_kb)}
                  />
                  <DetailRow
                    label="Tahun"
                    value={renderVal(vehicle?.th_buatan)}
                  />
                  <DetailRow
                    label="Wilayah"
                    value={renderVal(vehicle?.nm_wil)}
                  />
                  <DetailRow
                    label="Milik Ke"
                    value={renderVal(milikKeFormatted)}
                  />
                </div>
              </InfoCard>

              <InfoCard
                title="Detail Masa Pajak"
                icon={<FiCalendar size={20} />}
              >
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {invoiceMeta.map((item) => (
                    <div
                      key={item.label}
                      className="rounded-2xl border border-slate-200/50 bg-slate-50/50 p-4 transition-colors hover:bg-slate-50 dark:border-white/5 dark:bg-white/5 dark:hover:bg-white/10"
                    >
                      <span className="block text-[10px] font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500">
                        {item.label}
                      </span>
                      <div className="mt-2 text-sm font-bold text-slate-900 dark:text-white">
                        {item.value}
                      </div>
                    </div>
                  ))}
                </div>
              </InfoCard>

              <InfoCard title="Rincian Biaya" icon={<FiCreditCard size={20} />}>
                <div className="overflow-hidden rounded-[1.5rem] border border-slate-200/60 dark:border-white/10">
                  <div className="grid grid-cols-[minmax(0,1fr)_auto] border-b border-slate-200/60 bg-slate-50/50 px-5 py-4 text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:border-white/10 dark:bg-white/5 dark:text-slate-400">
                    <span>Komponen</span>
                    <span>Nominal</span>
                  </div>

                  <div className="divide-y divide-slate-100 dark:divide-white/5">
                    {biayaList.map((item) => (
                      <div
                        key={item.label}
                        className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-5 py-4 transition-colors hover:bg-slate-50/50 dark:hover:bg-white/5"
                      >
                        <div>
                          <div className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                            {item.label}
                          </div>
                        </div>

                        <div className="text-right text-sm font-bold text-slate-900 dark:text-white">
                          {isInspectOpen ? (
                            <span className="italic text-rose-500">
                              [Disamarkan]
                            </span>
                          ) : (
                            formatCurrency(item.value)
                          )}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="border-t border-slate-200/60 bg-slate-50 px-5 py-6 text-slate-900 dark:border-white/10 dark:bg-slate-950 dark:text-white">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <div className="text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:text-white/60">
                          Total Pembayaran
                        </div>
                        <div className="mt-1 text-xs text-slate-400 dark:text-white/40">
                          Ringkasan nominal tagihan saat ini
                        </div>
                      </div>
                      <div className="text-2xl font-black tracking-tight sm:text-3xl text-slate-900 dark:text-white">
                        {isInspectOpen ? (
                          <span className="text-sm italic text-slate-400 dark:text-white/70">
                            [Disamarkan]
                          </span>
                        ) : (
                          formatCurrency(totalBayar)
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </InfoCard>
            </div>

            <div className="flex flex-col gap-6 lg:sticky lg:top-6 lg:self-start">
              <InfoCard title="Invoice Summary" icon={<FiMapPin size={20} />}>
                <div className="space-y-4">
                  <div className="relative overflow-hidden rounded-2xl bg-white p-6 text-slate-900 shadow-xl ring-1 ring-slate-900/5 transition-colors dark:bg-[#0b1120] dark:text-white dark:shadow-2xl dark:ring-white/10">
                    <div className="pointer-events-none absolute -bottom-10 -right-10 h-32 w-32 rounded-full bg-blue-500/20 blur-[40px] dark:bg-blue-500/40" />
                    <div className="relative z-10">
                      <div className="text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:text-white/60">
                        Total Tagihan
                      </div>
                      <div className="mt-2 text-3xl font-black tracking-tight text-slate-900 dark:text-white">
                        {isInspectOpen ? (
                          <span className="text-sm italic text-slate-500 dark:text-white/80">
                            [Disamarkan saat inspeksi]
                          </span>
                        ) : (
                          formatCurrency(totalBayar)
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="grid gap-4 rounded-2xl border border-slate-200/60 bg-slate-50/50 p-5 dark:border-white/10 dark:bg-white/5">
                    <div className="flex items-center justify-between gap-3 text-sm">
                      <span className="text-slate-500 dark:text-slate-400">
                        Nopol
                      </span>
                      <span className="font-bold tracking-wide text-slate-900 dark:text-white">
                        {isInspectOpen
                          ? "[Disamarkan]"
                          : `${vehicle?.no_polisi1 ?? ""} ${vehicle?.no_polisi2 ?? ""} ${vehicle?.no_polisi3 ?? ""}`}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-3 text-sm">
                      <span className="text-slate-500 dark:text-slate-400">
                        Merk / Model
                      </span>
                      <span className="font-bold text-slate-900 dark:text-white">
                        {isInspectOpen
                          ? "[Disamarkan]"
                          : `${vehicle?.nm_merek_kb ?? "-"} / ${vehicle?.nm_model_kb ?? "-"}`}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-3 text-sm">
                      <span className="text-slate-500 dark:text-slate-400">
                        Masa Pajak
                      </span>
                      <span className="font-bold text-slate-900 dark:text-white">
                        {isInspectOpen
                          ? "[Disamarkan]"
                          : `${vehicle?.tg_akhir_pajak ?? "-"} → ${vehicle?.data_hitung_pajak?.tg_akhir_pajak_baru ?? "N/A"}`}
                      </span>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-4 text-[11px] font-medium leading-relaxed text-slate-500 dark:border-white/10 dark:bg-transparent dark:text-slate-400">
                    Data invoice ini mengikuti hasil cek Sambara dan otomatis menyesuaikan jika terdapat opsi bayar di muka.
                  </div>
                </div>
              </InfoCard>

              <button
                type="button"
                onClick={() => navigate(`/digital-data/sambara/cek-pajak-kendaraan`, { replace: true })}
                className="group flex w-full items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-5 py-3.5 text-sm font-bold text-slate-700 shadow-sm transition-all hover:bg-slate-50 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-slate-700 dark:hover:bg-slate-800"
              >
                <FiArrowLeft className="transition group-hover:-translate-x-1" />
                Kembali ke Pencarian
              </button>
            </div>
          </div>
        </div>
      )}

      <HitungTagihanModal
        isOpen={open}
        onClose={() => setOpen(false)}
        reSubmitInfoPkb={reSubmitInfoPkb}
        tglAkhir={dataBalikan?.detailData?.data?.data?.tg_akhir_pajak}
        tglAkhirSelanjutnya={
          dataByrKeDepan?.data?.tg_akhir_pajak_baru ??
          dataByrKeDepan?.data?.tg_akhir_pajak
        }
      />
    </>
  );
}
