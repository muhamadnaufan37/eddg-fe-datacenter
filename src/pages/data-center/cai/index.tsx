import { FiSearch } from "react-icons/fi";
import { MdAppRegistration } from "react-icons/md";
import ModuleMenuLayout from "../../../components/ui/ModuleMenuLayout";
import { usePageTitle } from "../../../hooks/usePageTitle";

const CaiMenuPage = () => {
  usePageTitle("Menu CAI");

  return (
    <ModuleMenuLayout
      breadcrumbLabel="Menu CAI"
      title="Pusat Data Kegiatan CAI"
      description="Kelola pencarian peserta dan pendaftaran data kegiatan CAI secara terpusat."
      items={[
        {
          code: "CAI-SEARCH",
          title: "Cari Data Peserta CAI",
          description:
            "Cari peserta kegiatan CAI berdasarkan nama lengkap, tanggal lahir, dan jenis kelamin.",
          icon: <FiSearch aria-hidden="true" className="h-5 w-5" />,
          path: "/digital-data/cai/search",
          ctaLabel: "Buka pencarian CAI",
        },
        {
          code: "CAI-REGISTER",
          title: "Registrasi Peserta Baru",
          description:
            "Tambahkan data peserta kegiatan CAI baru ke dalam database terpusat.",
          icon: <MdAppRegistration aria-hidden="true" className="h-6 w-6" />,
          path: "/digital-data/cai/registration",
          ctaLabel: "Mulai registrasi",
        },
      ]}
    />
  );
};

export default CaiMenuPage;
