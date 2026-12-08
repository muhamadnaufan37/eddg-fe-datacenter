import { FiMessageCircle, FiSearch } from "react-icons/fi";
import ModuleMenuLayout from "../../../components/ui/ModuleMenuLayout";
import { usePageTitle } from "../../../hooks/usePageTitle";

const PengaduanMenuPage = () => {
  usePageTitle("Menu Pengaduan");

  return (
    <ModuleMenuLayout
      breadcrumbLabel="Menu Pengaduan"
      title="Pusat Layanan & Pengaduan"
      description="Layanan pelaporan kendala data dan pelacakan status tiket aduan secara transparan."
      items={[
        {
          code: "PGD-SEARCH",
          title: "Cari Status Pengaduan",
          description:
            "Lacak riwayat dan balasan admin untuk pengaduan Anda menggunakan nomor kontak pelapor.",
          icon: <FiSearch aria-hidden="true" className="h-5 w-5" />,
          path: "/digital-data/pengaduan/search",
          ctaLabel: "Lacak status tiket",
        },
        {
          code: "PGD-TICKET",
          title: "Buat Laporan Baru (E-Ticket)",
          description:
            "Kirim laporan kendala data, kritik, atau saran melalui formulir e-ticket terintegrasi.",
          icon: <FiMessageCircle aria-hidden="true" className="h-5 w-5" />,
          path: "/digital-data/pengaduan/eticket",
          ctaLabel: "Buat e-ticket",
        },
      ]}
    />
  );
};

export default PengaduanMenuPage;
