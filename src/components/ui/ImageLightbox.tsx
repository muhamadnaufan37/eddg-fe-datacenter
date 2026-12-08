import { FiX } from "react-icons/fi";
import AccessibleModal from "./AccessibleModal";

interface ImageLightboxProps {
  isOpen: boolean;
  src: string | null | undefined;
  alt: string;
  caption?: string;
  onClose: () => void;
}

const ImageLightbox = ({
  isOpen,
  src,
  alt,
  caption,
  onClose,
}: ImageLightboxProps) => {
  if (!isOpen || !src) return null;

  return (
    <AccessibleModal
      isOpen={isOpen}
      onClose={onClose}
      labelledBy="lightbox-title"
      variant="center"
      maxWidthClass="max-w-3xl"
      zIndexClass="z-70"
    >
      <div className="bg-slate-950 text-white">
        <div className="flex items-center justify-between gap-3 border-b border-slate-800 px-4 py-3">
          <span
            id="lightbox-title"
            className="truncate text-sm font-semibold text-slate-100"
          >
            {caption || alt}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup pratinjau gambar"
            className="inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-xl bg-slate-800 px-3 text-xs font-bold text-white transition hover:bg-slate-700"
          >
            <FiX aria-hidden="true" className="h-4 w-4" />
            <span>Tutup</span>
          </button>
        </div>
        <div className="p-3 sm:p-4">
          <img
            src={src}
            alt={alt}
            width={1200}
            height={900}
            className="max-h-[75dvh] w-full rounded-xl object-contain"
          />
        </div>
      </div>
    </AccessibleModal>
  );
};

export default ImageLightbox;
