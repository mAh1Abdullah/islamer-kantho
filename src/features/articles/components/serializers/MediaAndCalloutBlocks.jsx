import Image from "next/image";
import dynamic from "next/dynamic";
import {
  Quote,
  Info,
  CheckCircle,
  AlertTriangle,
  Sparkles,
} from "lucide-react";
import { imageBuilder } from "@/lib/sanity";
import { sanitizeHref, sanitizeMediaUrl } from "@/utils/url.utils";

const ReactPlayer = dynamic(() => import("react-player"), { ssr: false });

const CALLOUT_STYLES = {
  info: {
    wrapper: "bg-blue-50/80 border-blue-200 text-blue-950",
    heading: "text-blue-900",
    icon: (
      <Info className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" aria-hidden="true" />
    ),
  },
  success: {
    wrapper: "bg-emerald-50/80 border-emerald-200 text-emerald-950",
    heading: "text-emerald-900",
    icon: (
      <CheckCircle
        className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5"
        aria-hidden="true"
      />
    ),
  },
  warning: {
    wrapper: "bg-amber-50/80 border-amber-200 text-amber-950",
    heading: "text-amber-900",
    icon: (
      <AlertTriangle
        className="w-5 h-5 text-amber-600 shrink-0 mt-0.5"
        aria-hidden="true"
      />
    ),
  },
  tip: {
    wrapper: "bg-primary/5 border-primary/30 text-slate-900",
    heading: "text-primary",
    icon: (
      <Sparkles
        className="w-5 h-5 text-primary shrink-0 mt-0.5"
        aria-hidden="true"
      />
    ),
  },
  note: {
    wrapper: "bg-slate-50 border-slate-200 text-slate-900",
    heading: "text-slate-900",
    icon: (
      <Info className="w-5 h-5 text-slate-600 shrink-0 mt-0.5" aria-hidden="true" />
    ),
  },
};

export function CalloutBlock({ node, anchorId, isActive, isReadingMode }) {
  const bodyText = node.content || node.text;
  const style = CALLOUT_STYLES[node.type] || CALLOUT_STYLES.info;

  return (
    <div
      id={anchorId}
      className={`my-6 flex gap-3.5 p-4 sm:p-5 rounded-xl border shadow-xs scroll-mt-24 transition-all duration-300 ${
        isReadingMode ? "max-w-[580px] mx-auto" : ""
      } ${style.wrapper} ${isActive ? "ring-2 ring-primary" : ""}`}
    >
      {style.icon}
      <div className="space-y-1 text-sm">
        {node.title && (
          <h4 className={`font-bold text-base m-0 ${style.heading}`}>
            {node.title}
          </h4>
        )}
        {bodyText && (
          <p className="text-sm md:text-base leading-relaxed m-0">{bodyText}</p>
        )}
      </div>
    </div>
  );
}

export function PullQuoteBlock({ node, anchorId, isReadingMode }) {
  return (
    <div
      id={anchorId}
      className={`my-8 text-center px-4 sm:px-10 py-6 border-y border-slate-200 scroll-mt-24 ${
        isReadingMode ? "max-w-[580px] mx-auto" : ""
      }`}
    >
      <Quote
        className="w-8 h-8 mx-auto text-primary/40 mb-2"
        aria-hidden="true"
      />
      {node.quote && (
        <p className="text-xl sm:text-2xl italic text-slate-900 leading-relaxed m-0">
          {node.quote}
        </p>
      )}
      {node.author && (
        <p className="mt-3 text-xs sm:text-sm font-semibold text-slate-600 mb-0">
          — {node.author}
        </p>
      )}
    </div>
  );
}

export function ArticleImageBlock({ node, isReadingMode }) {
  if (!node?.asset && !node?.url) return null;
  const imgUrl = node.url
    ? node.url
    : imageBuilder(node).width(1200).auto("format").url();

  return (
    <figure className={`my-8 ${isReadingMode ? "max-w-[580px] mx-auto" : ""}`}>
      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
        <Image
          src={imgUrl}
          alt={node.alt || "প্রবন্ধের ছবি"}
          fill
          sizes="(max-width: 768px) 100vw, 760px"
          className="object-cover"
        />
      </div>
      {node.caption && (
        <figcaption className="mt-2 text-center text-xs sm:text-sm text-slate-500">
          {node.caption}
        </figcaption>
      )}
    </figure>
  );
}

export function CodeSnippetBlock({ node, isReadingMode }) {
  if (!node?.code) return null;
  return (
    <div
      className={`my-6 overflow-hidden rounded-lg border border-slate-200 ${
        isReadingMode ? "max-w-[580px] mx-auto" : ""
      }`}
    >
      {node.filename && (
        <div className="border-b border-slate-200 bg-slate-50 px-4 py-2 text-xs text-slate-600 font-mono">
          {node.filename}
        </div>
      )}
      <pre className="overflow-x-auto bg-slate-900 p-4 text-xs sm:text-sm text-white m-0">
        <code>{node.code}</code>
      </pre>
    </div>
  );
}

export function YoutubeEmbedBlock({ node, isReadingMode }) {
  if (node?.videoId && !node?.url) {
    return (
      <figure className={`my-8 ${isReadingMode ? "max-w-[580px] mx-auto" : ""}`}>
        <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-slate-200 bg-black shadow-lg">
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${node.videoId}`}
            title={node.title || "YouTube video"}
            className="absolute inset-0 h-full w-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            loading="lazy"
          />
        </div>
        {(node.caption || node.title) && (
          <figcaption className="text-center text-xs md:text-sm text-gray-500 mt-2.5 font-medium">
            {node.caption || node.title}
          </figcaption>
        )}
      </figure>
    );
  }

  if (!node?.url) return null;
  return (
    <figure className={`my-8 ${isReadingMode ? "max-w-[580px] mx-auto" : ""}`}>
      <div className="relative w-full aspect-video rounded-2xl overflow-hidden bg-black shadow-lg border border-gray-200">
        <div className="absolute inset-0 w-full h-full">
          <ReactPlayer
            url={node.url}
            width="100%"
            height="100%"
            controls={true}
            light={true}
            className="w-full h-full object-cover"
          />
        </div>
      </div>
      {node.caption && (
        <figcaption className="text-center text-xs md:text-sm text-gray-500 mt-2.5 font-medium">
          {node.caption}
        </figcaption>
      )}
    </figure>
  );
}

export function AudioEmbedBlock({ node, isReadingMode }) {
  const safeAudioUrl = sanitizeMediaUrl(node?.url);
  if (!safeAudioUrl) return null;

  return (
    <div
      className={`my-8 p-5 md:p-6 rounded-2xl bg-gradient-to-br from-slate-50 to-emerald-50/40 border border-slate-200 shadow-md ${
        isReadingMode ? "max-w-[580px] mx-auto" : ""
      }`}
    >
      <div className="flex items-center justify-between mb-3">
        <h4 className="font-bold text-base md:text-lg text-slate-900">
          {node.title || "Audio Player"}
        </h4>
        {node.reciter && (
          <span className="text-xs font-semibold text-emerald-800">
            কারী: {node.reciter}
          </span>
        )}
      </div>
      <audio controls className="w-full mt-2 rounded-lg" src={safeAudioUrl} />
    </div>
  );
}

export function CtaButtonBlock({ node }) {
  const safeCtaUrl = sanitizeHref(node?.url, { fallback: "" });
  if (!safeCtaUrl || !node?.text) return null;
  const isExternal = /^https?:\/\//i.test(safeCtaUrl);

  return (
    <div className="my-8 text-center">
      <a
        href={safeCtaUrl}
        {...(isExternal
          ? { target: "_blank", rel: "noopener noreferrer" }
          : {})}
        className="inline-block px-8 py-3.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-semibold shadow-md hover:shadow-lg transition-all transform hover:-translate-y-0.5"
      >
        {node.text}
      </a>
    </div>
  );
}
