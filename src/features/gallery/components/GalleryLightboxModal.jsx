/**
 * @fileoverview Fullscreen lightbox dialog for viewing gallery photos and videos.
 */
import { useEffect } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { imageBuilder } from "@/lib/sanity";
import { sanitizeMediaUrl } from "@/utils/url.utils";

const ReactPlayer = dynamic(() => import("react-player"), { ssr: false });

/**
 * Accessible modal preview with Escape-key dismissal and body scroll locking.
 *
 * @param {Object} props
 * @param {import("@shared/types/domain.types.js").GalleryItem | null} props.item
 * @param {() => void} props.onClose
 */
export default function GalleryLightboxModal({ item, onClose }) {
  useEffect(() => {
    if (!item) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [item, onClose]);

  if (!item) {
    return null;
  }

  const lightboxVideoUrl = item.videoUrl ? sanitizeMediaUrl(item.videoUrl) : "";
  const lightboxImageUrl = item.image
    ? imageBuilder(item.image).width(1600).height(900).auto("format").url()
    : "";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={item.title || "মিডিয়া প্রিভিউ"}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 p-4 sm:p-8 animate-in fade-in duration-300"
      onClick={onClose}
    >
      <button
        type="button"
        className="absolute top-4 right-4 text-white/75 hover:text-white p-2 z-[110] transition-colors cursor-pointer"
        onClick={onClose}
        aria-label="বন্ধ করুন"
      >
        <svg
          className="w-8 h-8"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M6 18L18 6M6 6l12 12"
          />
        </svg>
      </button>

      <div
        className="relative w-full max-w-6xl max-h-[90vh] flex flex-col items-center justify-center animate-in zoom-in-95 duration-300"
        onClick={(e) => e.stopPropagation()}
      >
        {item.mediaType === "video" && lightboxVideoUrl ? (
          <div className="w-full aspect-video rounded overflow-hidden shadow-2xl">
            <ReactPlayer
              url={lightboxVideoUrl}
              width="100%"
              height="100%"
              controls={true}
              playing={true}
            />
          </div>
        ) : lightboxImageUrl ? (
          <div className="relative flex justify-center w-full h-full max-h-[90vh]">
            <Image
              src={lightboxImageUrl}
              alt={item.title || "Gallery Image"}
              width={1600}
              height={900}
              sizes="90vw"
              className="max-w-full max-h-[85vh] w-auto h-auto object-contain rounded shadow-2xl"
            />
          </div>
        ) : null}

        {item.title && (
          <div className="mt-4 text-center">
            <h3 className="text-xl md:text-2xl text-white font-medium">
              {item.title}
            </h3>
          </div>
        )}
      </div>
    </div>
  );
}
