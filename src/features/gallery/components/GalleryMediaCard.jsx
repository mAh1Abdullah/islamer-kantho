/**
 * @fileoverview Interactive media card for gallery photos and embedded videos.
 */
import dynamic from "next/dynamic";
import Image from "next/image";
import { imageBuilder } from "@/lib/sanity";
import { sanitizeMediaUrl } from "@/utils/url.utils";

const ReactPlayer = dynamic(() => import("react-player"), { ssr: false });

/**
 * Renders a single gallery item as a video preview trigger or an image card
 * with quick view and download actions.
 *
 * @param {Object} props
 * @param {import("@shared/types/domain.types.js").GalleryItem} props.item
 * @param {number} props.index
 * @param {(item: import("@shared/types/domain.types.js").GalleryItem) => void} props.onSelect
 */
export default function GalleryMediaCard({ item, index, onSelect }) {
  const isVideo = item.mediaType === "video";
  const videoUrl = sanitizeMediaUrl(item.videoUrl);
  const optimizedImageUrl = item.image
    ? imageBuilder(item.image).width(800).height(450).auto("format").url()
    : null;
  const downloadImageUrl = item.image
    ? typeof item.image === "string"
      ? sanitizeMediaUrl(item.image)
      : imageBuilder(item.image).auto("format").url()
    : "";

  return (
    <article className="relative aspect-video bg-black overflow-hidden rounded-xl shadow-md border border-gray-100 group">
      {isVideo && videoUrl ? (
        <button
          type="button"
          onClick={() => onSelect(item)}
          aria-label={`${item.title || "ভিডিও"} দেখুন`}
          className="absolute inset-0 w-full h-full cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-secondary"
        >
          <div className="pointer-events-none w-full h-full">
            <ReactPlayer
              url={videoUrl}
              width="100%"
              height="100%"
              light={true}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="w-14 h-14 bg-black/40 rounded-full flex items-center justify-center backdrop-blur-sm border border-white/20 shadow-lg transition-transform group-hover:scale-110">
              <svg
                className="w-6 h-6 text-white ml-1"
                fill="currentColor"
                viewBox="0 0 20 20"
                aria-hidden="true"
              >
                <path d="M4 4l12 6-12 6z" />
              </svg>
            </div>
          </div>
        </button>
      ) : optimizedImageUrl ? (
        <>
          <button
            type="button"
            onClick={() => onSelect(item)}
            aria-label={`${item.title || "ছবি"} বড় করে দেখুন`}
            className="absolute inset-0 w-full h-full cursor-pointer focus-visible:outline-2 focus-visible:outline-secondary"
          >
            <Image
              src={optimizedImageUrl}
              alt={item.title || "Gallery Image"}
              width={800}
              height={450}
              priority={index < 3}
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          </button>

          <div className="pointer-events-none absolute inset-x-0 bottom-0 sm:inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent sm:bg-black/50 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100 transition-opacity flex items-end sm:items-center justify-between sm:justify-center p-3 sm:p-4">
            <span className="text-xs font-medium text-white truncate max-w-[45%] sm:hidden">
              {item.title}
            </span>
            <div className="pointer-events-auto flex gap-2 sm:gap-3">
              <button
                type="button"
                onClick={() => onSelect(item)}
                className="px-3 py-1.5 sm:px-4 sm:py-2.5 bg-white/20 hover:bg-white/30 text-white text-xs sm:text-sm font-medium rounded-lg backdrop-blur-sm transition-colors flex items-center gap-1.5 sm:gap-2 cursor-pointer"
              >
                <svg
                  className="w-4 h-4 sm:w-5 sm:h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                  />
                </svg>
                দেখুন
              </button>
              {downloadImageUrl && (
                <a
                  href={downloadImageUrl}
                  download
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 sm:px-4 sm:py-2.5 bg-primary hover:bg-[#033b3b] text-white text-xs sm:text-sm font-medium rounded-lg shadow-lg flex items-center gap-1.5 sm:gap-2 transition-colors no-underline"
                >
                  <svg
                    className="w-4 h-4 sm:w-5 sm:h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                    />
                  </svg>
                  ডাউনলোড
                </a>
              )}
            </div>
          </div>
        </>
      ) : (
        <div className="w-full h-full flex items-center justify-center text-gray-500 bg-gray-100">
          No Media Available
        </div>
      )}
    </article>
  );
}
