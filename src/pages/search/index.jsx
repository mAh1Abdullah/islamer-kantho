/**
 * @fileoverview Sitewide article search page with debounced SWR queries and keyboard navigation.
 */
import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/router";
import useSWR from "swr";
import Layout from "@/components/Layout";
import SEO from "@/components/SEO";
import BlockPageHeader from "@/components/Block/BlockPageHeader";
import { getSiteSettings } from "@shared/cms/site.repository";
import { UI_TIMINGS_MS } from "@shared/constants/app.constants";
import SearchInputBox from "@features/search/components/SearchInputBox";
import SearchResultsList from "@features/search/components/SearchResultsList";

const fetchSearchResults = async (url) => {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error("Search request failed");
  }
  return res.json();
};

export default function SearchPage({ settings }) {
  const router = useRouter();
  const inputRef = useRef(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedTerm, setDebouncedTerm] = useState("");
  const [activeIndex, setActiveIndex] = useState(-1);
  const syncedQueryRef = useRef("");

  // Sync URL ?q= parameter if user arrives via SearchAction / shared link
  useEffect(() => {
    const qParam = typeof router.query?.q === "string" ? router.query.q : "";
    if (qParam && syncedQueryRef.current !== qParam) {
      syncedQueryRef.current = qParam;
      setSearchTerm(qParam);
      setDebouncedTerm(qParam);
    }
  }, [router.query?.q]);

  useEffect(() => {
    const trimmed = searchTerm.trim();
    if (!trimmed) {
      setDebouncedTerm("");
      setActiveIndex(-1);
      return;
    }
    const handler = setTimeout(() => {
      setDebouncedTerm(trimmed);
      setActiveIndex(-1);
    }, UI_TIMINGS_MS.SEARCH_DEBOUNCE);
    return () => clearTimeout(handler);
  }, [searchTerm]);

  const { data, error, isLoading } = useSWR(
    debouncedTerm ? `/api/search?q=${encodeURIComponent(debouncedTerm)}` : null,
    fetchSearchResults
  );

  const results = Array.isArray(data?.data) ? data.data : [];

  const handleTagSelect = (term) => {
    setSearchTerm(term);
    setDebouncedTerm(term);
    setActiveIndex(-1);
    inputRef.current?.focus();
  };

  const handleClear = () => {
    setSearchTerm("");
    setDebouncedTerm("");
    setActiveIndex(-1);
    inputRef.current?.focus();
  };

  const handleKeyDown = (e) => {
    if (e.key === "Escape") {
      if (activeIndex >= 0) {
        setActiveIndex(-1);
      } else if (searchTerm) {
        handleClear();
      }
      return;
    }

    if (e.key === "ArrowDown" && results.length > 0) {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % results.length);
      return;
    }

    if (e.key === "ArrowUp" && results.length > 0) {
      e.preventDefault();
      setActiveIndex((prev) => (prev <= 0 ? results.length - 1 : prev - 1));
      return;
    }

    if (e.key === "Enter") {
      if (activeIndex >= 0 && results[activeIndex]?.slug) {
        e.preventDefault();
        router.push(`/article/${results[activeIndex].slug}`);
      } else {
        setDebouncedTerm(searchTerm.trim());
      }
    }
  };

  const status = !debouncedTerm
    ? "idle"
    : isLoading
      ? "loading"
      : error
        ? "error"
        : results.length === 0
          ? "empty"
          : "success";

  return (
    <Layout settings={settings}>
      <SEO
        title="অনুসন্ধান"
        description="ইসলামের কন্ঠ ওয়েবসাইটে আপনার পছন্দের প্রবন্ধ ও জিজ্ঞাসা অনুসন্ধান করুন।"
        canonicalUrl="/search"
      />

      <BlockPageHeader
        title="আর্কাইভ অনুসন্ধান"
        subtitle="ইসলামের কন্ঠের প্রকাশিত প্রবন্ধ, সীরাত, তাফসীর ও জিজ্ঞাসা থেকে খুঁজুন"
      />

      <section className="w-full py-10 md:py-14 bg-white min-h-[50vh]">
        <div className="container">
          <SearchInputBox
            inputRef={inputRef}
            value={searchTerm}
            onChange={setSearchTerm}
            onClear={handleClear}
            onSubmit={() => setDebouncedTerm(searchTerm.trim())}
            onTagSelect={handleTagSelect}
            onKeyDown={handleKeyDown}
          />

          <SearchResultsList
            status={status}
            query={debouncedTerm}
            results={results}
            activeIndex={activeIndex}
          />
        </div>
      </section>
    </Layout>
  );
}

export async function getStaticProps({ preview = false }) {
  const settings = await getSiteSettings(preview);
  return {
    props: {
      settings: settings || null,
    },
    revalidate: 3600,
  };
}
