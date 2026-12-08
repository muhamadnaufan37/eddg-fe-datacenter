import { lazy, Suspense, type ReactNode } from "react";
import { Navigate } from "react-router-dom";
import Layout from "../components/Layout";
import RouteErrorBoundary from "../components/ErrorBoundary";
import { LoadingState } from "../components/ui/StateView";
import { FEATURE_FLAGS } from "../config/features";

const HomePage = lazy(() => import("../pages/HomePage"));
const CaiMenuPage = lazy(() => import("../pages/data-center/cai"));
const CaiRegistrationPage = lazy(
  () => import("../pages/data-center/cai/RegistrationPage"),
);
const CaiSearchPage = lazy(
  () => import("../pages/data-center/cai/SearchPage"),
);
const CaiShowPage = lazy(() => import("../pages/data-center/cai/ShowPage"));
const PengaduanMenuPage = lazy(
  () => import("../pages/data-center/pengaduan"),
);
const PengaduanSearchPage = lazy(
  () => import("../pages/data-center/pengaduan/SearchPage"),
);
const EticketPage = lazy(
  () => import("../pages/data-center/pengaduan/eticket"),
);
const SensusMenuPage = lazy(() => import("../pages/data-center/sensus"));
const SensusRegistrationPage = lazy(
  () => import("../pages/data-center/sensus/RegistrationPage"),
);
const SensusSearchPage = lazy(
  () => import("../pages/data-center/sensus/SearchPage"),
);
const SensusShowPage = lazy(
  () => import("../pages/data-center/sensus/ShowPage"),
);
const PresensiPage = lazy(() => import("../pages/data-center/presensi"));
const CekPajakKendaraanPage = lazy(
  () => import("../pages/data-center/sambara/CekPajakKendaraanPage"),
);
const ResultInfoPajakKendaraan = lazy(
  () => import("../pages/data-center/sambara/result"),
);
const DeviceIdPage = lazy(() => import("../pages/data-center/device-id"));
const WilayahPage = lazy(() => import("../pages/data-center/wilayah"));
const ZiswafPage = lazy(() => import("../pages/data-center/ziswaf"));
const ZiswafFinishPage = lazy(
  () => import("../pages/data-center/ziswaf/FinishPage"),
);
const ErrorPage = lazy(() => import("../pages/error"));

const withSuspense = (node: ReactNode) => (
  <Suspense fallback={<LoadingState message="Memuat halaman..." />}>
    {node}
  </Suspense>
);

export const routes = [
  {
    path: "/",
    element: <Layout />,
    errorElement: <RouteErrorBoundary />,
    children: [
      {
        index: true,
        element: withSuspense(<HomePage />),
      },
      {
        path: "digital-data/cai",
        element: withSuspense(<CaiMenuPage />),
      },
      {
        path: "digital-data/cai/registration",
        element: withSuspense(<CaiRegistrationPage />),
      },
      {
        path: "digital-data/cai/search",
        element: withSuspense(<CaiSearchPage />),
      },
      {
        path: "digital-data/cai/search/:kodeUuid",
        element: withSuspense(<CaiShowPage />),
      },
      {
        path: "digital-data/sensus",
        element: withSuspense(<SensusMenuPage />),
      },
      {
        path: "digital-data/sensus/registration",
        element: withSuspense(<SensusRegistrationPage />),
      },
      {
        path: "digital-data/sensus/search",
        element: withSuspense(<SensusSearchPage />),
      },
      {
        path: "digital-data/sensus/search/:kodeUuid",
        element: withSuspense(<SensusShowPage />),
      },
      {
        path: "digital-data/pengaduan",
        element: withSuspense(<PengaduanMenuPage />),
      },
      {
        path: "digital-data/pengaduan/search",
        element: withSuspense(<PengaduanSearchPage />),
      },
      {
        path: "digital-data/pengaduan/eticket",
        element: withSuspense(<EticketPage />),
      },
      {
        path: "digital-data/presensi",
        element: withSuspense(<PresensiPage />),
      },
      {
        path: "digital-data/device-id",
        element: withSuspense(<DeviceIdPage />),
      },
      {
        path: "digital-data/wilayah",
        element: withSuspense(<WilayahPage />),
      },
      {
        path: "digital-data/ziswaf",
        element: FEATURE_FLAGS.ziswafEnabled ? (
          withSuspense(<ZiswafPage />)
        ) : (
          <Navigate to="/" replace />
        ),
      },
      {
        path: "digital-data/ziswaf/finish",
        element: FEATURE_FLAGS.ziswafEnabled ? (
          withSuspense(<ZiswafFinishPage />)
        ) : (
          <Navigate to="/" replace />
        ),
      },
      {
        path: "digital-data/sambara/cek-pajak-kendaraan",
        element: withSuspense(<CekPajakKendaraanPage />),
      },
      {
        path: "digital-data/sambara/cek-pajak-kendaraan/result",
        element: withSuspense(<ResultInfoPajakKendaraan />),
      },
      {
        path: "*",
        element: withSuspense(<ErrorPage />),
      },
    ],
  },
];
