import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import NextLink from "next/link";
import PropTypes from "prop-types";
import clsx from "clsx";
import { RiCloseLine } from "react-icons/ri";
import { BiSearch } from "react-icons/bi";
import { CATEGORIES } from "@/db/categories.db";

export function MobileNavDrawer({
  isOpen,
  onClose,
  mainSections,
  isRouteActive,
  currentCategorySlug,
}) {
  const [activeCategoryGroup, setActiveCategoryGroup] = useState("article");
  const [isMounted, setIsMounted] = useState(false);
  const drawerPanelRef = useRef(null);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    const previouslyFocused = document.activeElement;
    const getFocusable = () =>
      Array.from(
        drawerPanelRef.current?.querySelectorAll(
          'a[href], button:not([disabled]), input, select, [tabindex]:not([tabindex="-1"])'
        ) || []
      );

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        onClose();
        return;
      }
      if (e.key !== "Tab") return;

      const focusable = getFocusable();
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last?.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first?.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";
    drawerPanelRef.current?.focus();

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
      if (previouslyFocused && typeof previouslyFocused.focus === "function") {
        previouslyFocused.focus();
      }
    };
  }, [isOpen, onClose]);

  if (!isMounted) return null;

  return createPortal(
    <div
      aria-hidden={!isOpen}
      className={clsx(
        "lg:hidden fixed inset-0 z-[60] transition-[visibility] duration-300",
        isOpen ? "pointer-events-auto visible" : "pointer-events-none invisible"
      )}
    >
      <div
        onClick={onClose}
        className={clsx(
          "absolute inset-0 bg-slate-900/50 backdrop-blur-[1px] transition-opacity duration-300",
          isOpen ? "opacity-100" : "opacity-0"
        )}
      />

      <div
        id="mobile-navigation-panel"
        ref={drawerPanelRef}
        role="dialog"
        aria-modal="true"
        aria-label="নেভিগেশন মেনু"
        tabIndex={-1}
        className={clsx(
          "absolute inset-y-0 right-0 flex w-[88%] max-w-sm flex-col gap-6 overflow-y-auto bg-primary text-white p-5 shadow-2xl border-l-2 border-secondary transition-transform duration-300 ease-out focus:outline-none",
          isOpen ? "translate-x-0" : "translate-x-full"
        )}
      >
        <div className="flex items-center justify-between pb-3 border-b border-white/15">
          <span className="text-base font-bold text-secondary">মেনু</span>
          <button
            type="button"
            onClick={onClose}
            aria-label="মেনু বন্ধ করুন"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-white/10 text-white hover:bg-secondary hover:text-primary transition-colors cursor-pointer"
          >
            <RiCloseLine size={22} />
          </button>
        </div>

        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-secondary mb-2.5 px-1">
            প্রধান পাতা
          </p>
          <div className="grid grid-cols-1 gap-1.5">
            {mainSections.map((item) => {
              const active = isRouteActive(item.url);
              return (
                <NextLink
                  key={item.url}
                  href={item.url}
                  onClick={onClose}
                  className={clsx(
                    "flex items-center justify-between min-h-[2.75rem] px-3.5 py-2.5 rounded-lg text-sm font-bold no-underline transition-colors",
                    active
                      ? "bg-white text-primary ring-2 ring-secondary"
                      : "text-white hover:bg-white/10 hover:text-secondary"
                  )}
                >
                  <span>{item.title}</span>
                  {active && (
                    <span className="w-2 h-2 rounded-full bg-primary" />
                  )}
                </NextLink>
              );
            })}
          </div>
        </div>

        <div className="pt-3 border-t border-white/15">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3 px-1">
            <p className="text-xs font-bold uppercase tracking-wider text-secondary m-0">
              বিষয়ভিত্তিক বিভাগ
            </p>
            <div className="flex flex-wrap items-center gap-1 bg-black/20 p-1 rounded-lg">
              {Object.keys(CATEGORIES).map((groupKey) => (
                <button
                  key={groupKey}
                  type="button"
                  onClick={() => setActiveCategoryGroup(groupKey)}
                  className={clsx(
                    "min-h-[2.25rem] px-3 py-1.5 rounded-md text-xs font-bold transition-colors cursor-pointer",
                    activeCategoryGroup === groupKey
                      ? "bg-secondary text-primary"
                      : "text-white/80 hover:text-white"
                  )}
                >
                  {CATEGORIES[groupKey].title}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            {CATEGORIES[activeCategoryGroup]?.list?.map((cat) => {
              const isCatActive = currentCategorySlug === cat.slug;
              return (
                <NextLink
                  key={cat.slug}
                  href={`/category/${cat.slug}`}
                  onClick={onClose}
                  className={clsx(
                    "flex items-center min-h-[2.75rem] px-3 py-2 rounded-md text-xs font-semibold no-underline transition-colors truncate",
                    isCatActive
                      ? "bg-white text-primary font-bold ring-1 ring-secondary"
                      : "bg-white/10 text-white hover:bg-secondary hover:text-primary"
                  )}
                >
                  {cat.title}
                </NextLink>
              );
            })}
          </div>
        </div>

        <div className="mt-auto pt-3 border-t border-white/15 flex flex-wrap items-center justify-between gap-3">
          <NextLink
            href="/search"
            onClick={onClose}
            className="flex-1 min-w-[8.5rem] min-h-[2.75rem] flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-white/15 text-white hover:bg-white hover:text-primary text-xs font-bold no-underline transition-colors"
          >
            <BiSearch size={16} />
            <span>আর্কাইভ অনুসন্ধান</span>
          </NextLink>
          <NextLink
            href="/lekha-patanur-niyomaboli"
            onClick={onClose}
            className="flex-1 min-w-[8.5rem] min-h-[2.75rem] flex items-center justify-center py-2.5 px-4 rounded-lg bg-secondary text-primary hover:bg-white text-xs font-bold no-underline transition-colors"
          >
            লেখা পাঠান
          </NextLink>
        </div>
      </div>
    </div>,
    document.body
  );
}

MobileNavDrawer.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  mainSections: PropTypes.array.isRequired,
  isRouteActive: PropTypes.func.isRequired,
  currentCategorySlug: PropTypes.string,
};
