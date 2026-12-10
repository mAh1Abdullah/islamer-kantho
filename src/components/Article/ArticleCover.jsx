import Image from "next/image";
import PropTypes from "prop-types";
import { imageBuilder } from "@/lib/sanity";

const ArticleCover = ({ className = "", src, title, ...rest }) => {
  if (!src) return null;

  return (
    <div className={`ik_single_cover w-full h-auto ${className}`} {...rest}>
      <Image
        src={imageBuilder(src).width(660).height(372).auto("format").url()}
        alt={title || "Article Cover"}
        width={660}
        height={372}
        priority
        fetchPriority="high"
        sizes="(max-width: 768px) 100vw, 58vw"
        className="w-full h-auto rounded-lg object-cover"
      />
    </div>
  );
};

ArticleCover.propTypes = {
  className: PropTypes.string,
  src: PropTypes.oneOfType([PropTypes.object, PropTypes.string]),
  title: PropTypes.string,
};

export default ArticleCover;
