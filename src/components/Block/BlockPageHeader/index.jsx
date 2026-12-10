import Image from "next/image";
import clsx from "clsx";

const BlockPageHeader = ({ className, title, subtitle, ...rest }) => {
  return (
    <section
      className={clsx(
        "relative isolate py-12 sm:py-20 md:py-24 text-center text-white overflow-hidden bg-[#044f4f]",
        className
      )}
      {...rest}
    >
      <div className="absolute inset-0 z-0 pointer-events-none" aria-hidden="true">
        <Image
          src="/img/banner.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#044f4f]/90 via-[#044f4f]/80 to-[#044f4f]/65" />
      </div>

      <div className="relative z-10 max-w-[800px] mx-auto px-4">
        <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white leading-snug mb-3 text-balance">
          {title}
        </h1>
        {subtitle && (
          <p className="text-sm sm:text-base leading-relaxed text-white/90 mb-0 max-w-2xl mx-auto">
            {subtitle}
          </p>
        )}
      </div>
    </section>
  );
};

export default BlockPageHeader;
