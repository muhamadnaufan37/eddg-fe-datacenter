import { FiSearch } from "react-icons/fi";
import { MdAppRegistration } from "react-icons/md";
import ModuleMenuLayout from "../../../components/ui/ModuleMenuLayout";
import { usePageTitle } from "../../../hooks/usePageTitle";

const SensusMenuPage = () => {
  usePageTitle("Menu Sensus");

  return (
    <ModuleMenuLayout
      breadcrumbLabel="Menu Sensus"
      title="Pusat Layanan Data Sensus"
      description="Pilih pencarian data atau registrasi peserta baru untuk mengelola data sensus generus."
      items={[
        {
          code: "SNS-SEARCH",
          title: "Cari Data Sensus",
          description:
            "Cari data sensus warga generus menggunakan nama lengkap, tanggal lahir, dan nama orang tua.",
          icon: <FiSearch aria-hidden="true" className="h-5 w-5" />,
          path: "/digital-data/sensus/search",
          ctaLabel: "Buka pencarian sensus",
        },
        {
          code: "SNS-REGISTER",
          title: "Registrasi Data Baru",
          description:
            "Tambahkan data sensus baru ke sistem basis data terpusat dengan identitas lengkap.",
          icon: <MdAppRegistration aria-hidden="true" className="h-6 w-6" />,
          path: "/digital-data/sensus/registration",
          ctaLabel: "Mulai registrasi",
        },
      ]}
    />
  );
};

export default SensusMenuPage;
