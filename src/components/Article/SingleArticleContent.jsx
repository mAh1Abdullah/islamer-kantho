import { useMemo } from "react";
import PropTypes from "prop-types";
import BlockContent from "@sanity/block-content-to-react";
import { sanityConfig } from "@/lib/sanity";
import { buildBlockAnchorMap } from "@/utils/articleContent.utils";
import { sanitizeHref } from "@/utils/url.utils";
import markdownStyles from "@/styles/markdownStyles.module.css";
import {
  HadithBlock,
  QuranVerseBlock,
} from "@features/articles/components/serializers/ScriptureBlocks";
import {
  ArticleImageBlock,
  AudioEmbedBlock,
  CalloutBlock,
  CodeSnippetBlock,
  CtaButtonBlock,
  PullQuoteBlock,
  YoutubeEmbedBlock,
} from "@features/articles/components/serializers/MediaAndCalloutBlocks";

if (BlockContent && BlockContent.defaultProps) {
  delete BlockContent.defaultProps;
}

const SCALE_CLASS_MAP = {
  sm: markdownStyles.scaleSm,
  base: markdownStyles.scaleBase,
  lg: markdownStyles.scaleLg,
  xl: markdownStyles.scaleXl,
};

function resolveAnchorId(blockKey, anchorMap) {
  if (!blockKey) return undefined;
  return anchorMap[blockKey] || `article-block-${blockKey}`;
}

export default function SingleArticleContent({
  content,
  fontScale = "base",
  activeBlockKey = null,
  isReadingMode = false,
}) {
  const normalizedBlocks = useMemo(() => {
    if (!Array.isArray(content)) return [];
    return content.map((block, idx) => ({
      ...block,
      _key: block?._key || `block-${idx}`,
    }));
  }, [content]);

  const anchorMap = useMemo(
    () => buildBlockAnchorMap(normalizedBlocks),
    [normalizedBlocks]
  );

  const serializers = useMemo(
    () => ({
      marks: {
        left: ({ children }) => (
          <span className="block text-left w-full">{children}</span>
        ),
        center: ({ children }) => (
          <span className="block text-center w-full">{children}</span>
        ),
        right: ({ children }) => (
          <span className="block text-right w-full">{children}</span>
        ),
        justify: ({ children }) => (
          <span className="block text-justify w-full">{children}</span>
        ),
        code: ({ children }) => (
          <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[0.9em] text-primary">
            {children}
          </code>
        ),
        link: ({ children, mark }) => {
          const href = sanitizeHref(mark?.href, { fallback: "#" });
          const isExternal = /^https?:\/\//i.test(href);
          return (
            <a
              href={href}
              {...(isExternal
                ? { target: "_blank", rel: "noopener noreferrer nofollow" }
                : {})}
              className="text-primary underline underline-offset-2 hover:text-[#033b3b] font-medium"
            >
              {children}
            </a>
          );
        },
      },
      types: {
        block: ({ node, children }) => {
          const style = node?.style || "normal";
          const blockKey = node?._key;
          const anchorId = resolveAnchorId(blockKey, anchorMap);
          const isActive = Boolean(blockKey && activeBlockKey === blockKey);
          const highlightClass = isActive
            ? "bg-[#D1BB9E]/25 ring-1 ring-[#044f4f]/30 rounded-lg px-3 py-2 transition-all duration-300"
            : "transition-colors duration-200";

          if (style === "h1") {
            return (
              <h1 id={anchorId} className={`scroll-mt-24 ${highlightClass}`}>
                {children}
              </h1>
            );
          }
          if (style === "h2") {
            return (
              <h2 id={anchorId} className={`scroll-mt-24 ${highlightClass}`}>
                {children}
              </h2>
            );
          }
          if (style === "h3") {
            return (
              <h3 id={anchorId} className={`scroll-mt-24 ${highlightClass}`}>
                {children}
              </h3>
            );
          }
          if (style === "h4") {
            return (
              <h4 id={anchorId} className={`scroll-mt-24 ${highlightClass}`}>
                {children}
              </h4>
            );
          }
          if (style === "blockquote") {
            return (
              <blockquote
                id={anchorId}
                className={`scroll-mt-24 border-l-4 border-primary bg-primary/5 px-6 py-4 italic rounded-r-lg ${highlightClass}`}
              >
                {children}
              </blockquote>
            );
          }

          return (
            <p id={anchorId} className={`scroll-mt-24 ${highlightClass}`}>
              {children}
            </p>
          );
        },
        quranVerse: ({ node }) => (
          <QuranVerseBlock
            node={node}
            anchorId={resolveAnchorId(node?._key, anchorMap)}
            isActive={Boolean(node?._key && activeBlockKey === node._key)}
            isReadingMode={isReadingMode}
          />
        ),
        hadith: ({ node }) => (
          <HadithBlock
            node={node}
            anchorId={resolveAnchorId(node?._key, anchorMap)}
            isActive={Boolean(node?._key && activeBlockKey === node._key)}
            isReadingMode={isReadingMode}
          />
        ),
        callout: ({ node }) => (
          <CalloutBlock
            node={node}
            anchorId={resolveAnchorId(node?._key, anchorMap)}
            isActive={Boolean(node?._key && activeBlockKey === node._key)}
            isReadingMode={isReadingMode}
          />
        ),
        pullQuote: ({ node }) => (
          <PullQuoteBlock
            node={node}
            anchorId={resolveAnchorId(node?._key, anchorMap)}
            isReadingMode={isReadingMode}
          />
        ),
        image: ({ node }) => (
          <ArticleImageBlock node={node} isReadingMode={isReadingMode} />
        ),
        code: ({ node }) => (
          <CodeSnippetBlock node={node} isReadingMode={isReadingMode} />
        ),
        youtube: ({ node }) => (
          <YoutubeEmbedBlock node={node} isReadingMode={isReadingMode} />
        ),
        audioBlock: ({ node }) => (
          <AudioEmbedBlock node={node} isReadingMode={isReadingMode} />
        ),
        ctaButton: ({ node }) => <CtaButtonBlock node={node} />,
      },
    }),
    [activeBlockKey, isReadingMode, anchorMap]
  );

  const scaleClass = SCALE_CLASS_MAP[fontScale] || SCALE_CLASS_MAP.base;
  const readingModeClass = isReadingMode ? markdownStyles.readingMode : "";

  return (
    <BlockContent
      className={`${markdownStyles.markdown} ${scaleClass} ${readingModeClass} mb-6`}
      blocks={normalizedBlocks}
      serializers={serializers}
      projectId={sanityConfig.projectId}
      dataset={sanityConfig.dataset}
      ignoreUnknownTypes={true}
      renderContainerOnSingleChild={false}
      imageOptions={{}}
    />
  );
}

SingleArticleContent.propTypes = {
  content: PropTypes.array,
  fontScale: PropTypes.string,
  activeBlockKey: PropTypes.string,
  isReadingMode: PropTypes.bool,
};
