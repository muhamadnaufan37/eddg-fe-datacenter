import { FiCalendar } from "react-icons/fi";
import AccessibleModal from "../../../../../components/ui/AccessibleModal";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  reSubmitInfoPkb: () => void;
  tglAkhir?: string;
  tglAkhirSelanjutnya?: string;
}

export default function HitungTagihanModal({
  isOpen,
  onClose,
  reSubmitInfoPkb,
  tglAkhir,
  tglAkhirSelanjutnya,
}: ModalProps) {
  return (
    <AccessibleModal
      isOpen={isOpen}
      onClose={onClose}
      labelledBy="hitung-tagihan-title"
      variant="sheet"
      maxWidthClass="max-w-md"
      zIndexClass="z-60"
    >
      <div className="flex justify-center pt-3">
        <span className="h-1.5 w-12 rounded-full bg-slate-300 dark:bg-slate-600" />
      </div>

      <div className="flex flex-col gap-4 p-5 text-slate-900 dark:text-white sm:p-6">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300">
          <FiCalendar aria-hidden="true" className="h-6 w-6" />
        </div>

        <h2
          id="hitung-tagihan-title"
          className="text-center text-lg font-bold text-slate-900 dark:text-white"
        >
          Hitung Tagihan Selanjutnya
        </h2>

        <p className="text-center text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          Kendaraan ini dapat dihitung tagihan pajak untuk tahun selanjutnya.
        </p>

        <div className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-700 dark:bg-slate-800/60 sm:grid-cols-2">
          <div>
            <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              Tgl. Akhir Pajak
            </p>
            <p className="mt-0.5 text-sm font-bold text-slate-900 dark:text-white">
              {tglAkhir ?? "-"}
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              Tgl. Akhir Selanjutnya
            </p>
            <p className="mt-0.5 text-sm font-bold text-slate-900 dark:text-white">
              {tglAkhirSelanjutnya ?? "-"}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-11 items-center justify-center rounded-xl border border-slate-300 px-4 text-sm font-bold text-slate-700 transition hover:bg-slate-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Tidak
          </button>
          <button
            type="button"
            onClick={reSubmitInfoPkb}
            className="inline-flex min-h-11 items-center justify-center rounded-xl bg-emerald-700 px-4 text-sm font-bold text-white transition hover:bg-emerald-800"
          >
            Ya, hitung
          </button>
        </div>
      </div>
    </AccessibleModal>
  );
}
