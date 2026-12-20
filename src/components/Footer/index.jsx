import Link from "next/link";
import PropTypes from "prop-types";
import clsx from "clsx";
import BrandLogo from "../BrandLogo";
import { toBengaliNumber } from "@/utils/articleContent.utils";
import { SITE_CONFIG } from "@shared/constants/app.constants";
import {
  FooterArabesquePattern,
  MosqueLanternBackdrop,
} from "@features/navigation/components/MosqueLanternBackdrop";

const CATEGORY_LINKS = [
  { title: "তাফসীর", url: "/category/tafsir" },
  { title: "হাদীস", url: "/category/hadith" },
  { title: "সীরাত", url: "/category/sirath" },
  { title: "আকাঈদ", url: "/category/aqaidh" },
  { title: "সালাত", url: "/category/salath" },
  { title: "পারিবারিক জীবন", url: "/category/paribarik-jibon" },
];

const QUICK_LINKS = [
  { title: "প্রচ্ছদ", url: "/" },
  { title: "আর্কাইভ", url: "/archive" },
  { title: "মিডিয়া গ্যালারি", url: "/gallery" },
  { title: "সম্পাদকীয়", url: "/sompadokiyo" },
  { title: "আমাদের পরিচিতি", url: "/amader-porichithi" },
  { title: "লেখা পাঠানোর নিয়মাবলী", url: "/lekha-patanur-niyomaboli" },
  { title: "যোগাযোগের মাধ্যম", url: "/jugajuger-maddyom" },
  { title: "অনুসন্ধান", url: "/search" },
];

const Footer = ({ className }) => {
  const currentYear = new Date().getFullYear();

  return (
    <footer
      className={clsx(
        "relative w-full overflow-hidden text-white select-none sm:select-auto",
        className
      )}
    >
      <MosqueLanternBackdrop />

      <div className="relative w-full bg-primary">
        <FooterArabesquePattern />

        <div className="container relative z-10 pt-6 pb-12 md:pt-8 md:pb-16">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-4 space-y-4">
              <Link
                href="/"
                aria-label="ইসলামের কন্ঠ — প্রচ্ছদ"
                className="inline-flex items-center rounded-2xl no-underline transition-opacity duration-150 hover:opacity-95 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-secondary"
              >
                <BrandLogo
                  variant="emblem"
                  theme="dark"
                  decorative
                  className="h-28 w-28 sm:h-32 sm:w-32"
                  badgeClassName="rounded-2xl ring-2 ring-secondary/50 shadow-lg"
                />
              </Link>

              <p className="text-white/90 text-sm leading-relaxed max-w-md mb-0">
                “ইসলামের কন্ঠ” এর মাধ্যমে জনসম্মুখে ‘আহলে সুন্নাত ওয়াল জামাআত’
                এর আক্বীদাহ অনুযায়ী ইসলামের সঠিক চিত্র উপস্থাপন, সেই সাথে
                অপব্যাখ্যা ও ভ্রান্ত ধারণা নিরসনের লক্ষ্যে কাজ করা আমাদের
                একমাত্র উদ্দেশ্য। বাংলা ভাষায় বিশুদ্ধ ইসলামী জ্ঞানের নির্ভরযোগ্য
                ক্ষেত্র।
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-2.5 text-xs text-secondary font-medium">
                <span>কুরআন ও সুন্নাহ ভিত্তিক গবেষণা</span>
                <span aria-hidden="true">·</span>
                <span>আহলে সুন্নাত ওয়াল জামাআত</span>
              </div>
            </div>

            <div className="lg:col-span-3 space-y-3">
              <h3 className="text-sm font-bold text-secondary tracking-wider uppercase pb-2 border-b border-secondary/30">
                প্রধান বিভাগসমূহ
              </h3>
              <ul className="list-none p-0 m-0 space-y-2">
                {CATEGORY_LINKS.map((item) => (
                  <li key={item.url} className="m-0">
                    <Link
                      href={item.url}
                      className="text-sm text-white/90 hover:text-secondary transition-colors no-underline inline-block"
                    >
                      {item.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-2 space-y-3">
              <h3 className="text-sm font-bold text-secondary tracking-wider uppercase pb-2 border-b border-secondary/30">
                গুরুত্বপূর্ণ লিংক
              </h3>
              <ul className="list-none p-0 m-0 space-y-2">
                {QUICK_LINKS.map((item) => (
                  <li key={item.url} className="m-0">
                    <Link
                      href={item.url}
                      className="text-sm text-white/90 hover:text-secondary transition-colors no-underline inline-block"
                    >
                      {item.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-3 space-y-3">
              <h3 className="text-sm font-bold text-secondary tracking-wider uppercase pb-2 border-b border-secondary/30">
                যোগাযোগ ও লেখা
              </h3>
              <p className="text-xs text-white/85 leading-relaxed mb-3">
                ইসলামের কন্ঠে আপনার প্রবন্ধ বা অনুবাদ প্রকাশের জন্য আমাদের
                নীতিমালা অনুসরণ করে লেখা পাঠান।
              </p>
              <div className="space-y-1.5 text-xs text-white/90">
                <p className="mb-1 break-words">
                  <span className="text-secondary font-semibold">ই-মেইল: </span>
                  <a
                    href={`mailto:${SITE_CONFIG.contactEmail}`}
                    className="text-white hover:text-secondary underline transition-colors"
                  >
                    {SITE_CONFIG.contactEmail}
                  </a>
                </p>
                <p className="mb-0">
                  <span className="text-secondary font-semibold">ফেসবুক: </span>
                  <a
                    href="https://www.facebook.com/islamerkantho"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-white hover:text-secondary underline transition-colors"
                  >
                    fb.com/islamerkantho
                  </a>
                </p>
              </div>
              <div className="pt-2">
                <Link
                  href="/lekha-patanur-niyomaboli"
                  className="inline-block px-4 py-2 rounded-md bg-secondary text-primary text-xs font-bold hover:bg-white transition-colors no-underline whitespace-nowrap shadow-xs"
                >
                  লেখা পাঠানোর নিয়মাবলী
                </Link>
              </div>
            </div>
          </div>
        </div>

        <div className="relative z-10 w-full bg-black/25 border-t border-secondary/25">
          <div className="container py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-white/80">
            <p className="m-0">
              © ২০২০–{toBengaliNumber(currentYear)}{" "}
              <strong className="text-secondary">ইসলামের কন্ঠ</strong>।
              সর্বস্বত্ব সংরক্ষিত।
            </p>
            <p className="m-0">
              কারিগরি সহযোগিতায়{" "}
              <a
                className="text-secondary font-bold hover:underline"
                href="https://dot9.dev/"
                target="_blank"
                rel="noreferrer"
              >
                Dot9.dev
              </a>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

Footer.propTypes = {
  className: PropTypes.string,
};

export default Footer;
