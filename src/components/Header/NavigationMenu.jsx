import { useState, useEffect, memo, useCallback } from "react";
import NextLink from "next/link";
import { useRouter } from "next/router";
import clsx from "clsx";
import { RiMenuLine, RiCloseLine } from "react-icons/ri";
import { BiSearch } from "react-icons/bi";
import BrandLogo from "../BrandLogo";
import { MobileNavDrawer } from "@features/navigation/components/MobileNavDrawer";

const MAIN_SECTIONS = [
  { title: "প্রচ্ছদ", url: "/" },
  { title: "আর্কাইভ", url: "/archive" },
  { title: "গ্যালারি", url: "/gallery" },
  { title: "সম্পাদকীয়", url: "/sompadokiyo" },
  { title: "আমাদের পরিচিতি", url: "/amader-porichithi" },
];

const NavigationMenu = () => {
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleRouteChange = () => setMobileMenuOpen(false);
    router?.events?.on("routeChangeStart", handleRouteChange);
    return () => {
      router?.events?.off("routeChangeStart", handleRouteChange);
    };
  }, [router]);

  const closeDrawer = useCallback(() => setMobileMenuOpen(false), []);

  const isRouteActive = useCallback(
    (url) => {
      if (!router?.pathname) return false;
      if (url === "/") return router.pathname === "/";
      return router.pathname.startsWith(url) || router.asPath === url;
    },
    [router?.pathname, router?.asPath]
  );

  const currentCategorySlug =
    router?.pathname === "/category/[slug]"
      ? String(router?.query?.slug || "")
      : null;

  return (
    <div
      className="w-full max-w-full overflow-x-hidden bg-primary text-white border-b-2 border-secondary shadow-md"
      style={{ fontFamily: 'var(--font-hnt), "Arial", sans-serif' }}
    >
      <div className="container-lg mx-auto w-full max-w-full px-3 sm:px-4">
        <div className="flex min-h-[4rem] py-1.5 items-center justify-between gap-2 sm:gap-4">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <NextLink
              href="/"
              aria-label="ইসলামের কন্ঠ — প্রচ্ছদ"
              className="inline-flex items-center min-h-[2.75rem] py-1 rounded-md no-underline shrink-0 transition-opacity duration-150 hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary"
            >
              <BrandLogo
                variant="full"
                theme="dark"
                decorative
                className="h-[2.35rem] sm:h-[2.65rem] md:h-[2.85rem] w-auto"
              />
            </NextLink>
          </div>

          <nav
            aria-label="প্রধান নেভিগেশন মেনু"
            className="hidden lg:flex flex-wrap items-center justify-center gap-1 xl:gap-1.5"
          >
            {MAIN_SECTIONS.map((item) => {
              const active = isRouteActive(item.url);
              return (
                <NextLink
                  key={item.url}
                  href={item.url}
                  aria-current={active ? "page" : undefined}
                  className={clsx(
                    "relative inline-flex items-center min-h-[2.5rem] px-3 py-2 rounded-md text-[clamp(0.78rem,0.74rem+0.15vw,0.85rem)] leading-5 font-bold transition-all duration-150 no-underline",
                    active
                      ? "bg-white text-primary shadow-xs ring-2 ring-secondary"
                      : "text-white/90 hover:text-white hover:bg-white/10"
                  )}
                >
                  {item.title}
                  {active && (
                    <span
                      className="absolute bottom-0 left-2 right-2 h-0.5 bg-secondary rounded-full"
                      aria-hidden="true"
                    />
                  )}
                </NextLink>
              );
            })}
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <NextLink
              href="/search"
              title="অনুসন্ধান করুন"
              aria-label="অনুসন্ধান করুন"
              className={clsx(
                "inline-flex items-center justify-center gap-1.5 min-w-[2.75rem] min-h-[2.75rem] px-3 py-2 rounded-lg text-[clamp(0.75rem,0.72rem+0.15vw,0.82rem)] font-bold transition-colors no-underline",
                isRouteActive("/search")
                  ? "bg-white text-primary ring-2 ring-secondary"
                  : "bg-white/10 text-white hover:bg-secondary hover:text-primary"
              )}
            >
              <BiSearch size={18} />
              <span className="hidden sm:inline">অনুসন্ধান</span>
            </NextLink>

            <NextLink
              href="/lekha-patanur-niyomaboli"
              className="hidden sm:inline-flex items-center justify-center min-h-[2.75rem] px-3.5 py-2 rounded-lg text-[clamp(0.75rem,0.72rem+0.15vw,0.82rem)] font-bold bg-secondary text-primary hover:bg-white hover:text-primary transition-colors no-underline shadow-xs"
            >
              লেখা পাঠান
            </NextLink>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation-panel"
              aria-label={mobileMenuOpen ? "মেনু বন্ধ করুন" : "মেনু খুলুন"}
              className="lg:hidden inline-flex items-center justify-center min-w-[2.75rem] min-h-[2.75rem] p-2 rounded-lg text-white bg-white/10 hover:bg-secondary hover:text-primary focus-visible:outline-2 focus-visible:outline-white transition-colors cursor-pointer"
            >
              {mobileMenuOpen ? (
                <RiCloseLine size={24} />
              ) : (
                <RiMenuLine size={24} />
              )}
            </button>
          </div>
        </div>
      </div>

      <MobileNavDrawer
        isOpen={mobileMenuOpen}
        onClose={closeDrawer}
        mainSections={MAIN_SECTIONS}
        isRouteActive={isRouteActive}
        currentCategorySlug={currentCategorySlug}
      />
    </div>
  );
};

export default memo(NavigationMenu);
