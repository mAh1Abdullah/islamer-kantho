/**
 * @fileoverview Media gallery route displaying Sanity photos and videos with lightbox support.
 */
import { useState, useCallback } from "react";
import Layout from "@/components/Layout";
import SEO from "@/components/SEO";
import { getAllGalleries, getSiteSettings } from "@shared/cms/site.repository";
import GalleryMediaCard from "@features/gallery/components/GalleryMediaCard";
import GalleryLightboxModal from "@features/gallery/components/GalleryLightboxModal";

export default function GalleryPage({ galleries, settings }) {
  const [lightboxData, setLightboxData] = useState(null);

  const openLightbox = useCallback((item) => {
    setLightboxData(item);
  }, []);

  const closeLightbox = useCallback(() => {
    setLightboxData(null);
  }, []);

  return (
    <Layout settings={settings}>
      <SEO
        title="গ্যালারি"
        description="ইসলামের কন্ঠ এর ছবি এবং ভিডিও গ্যালারি।"
        canonicalUrl="/gallery"
      />

      <div className="py-10 md:py-16">
        <div className="container mx-auto px-4">
          <header className="mb-10 text-center">
            <h1 className="text-3xl md:text-5xl font-bold text-gray-900 mb-3">
              মিডিয়া গ্যালারি
            </h1>
            <p className="text-gray-600 text-lg">
              আমাদের সকল চিত্র এবং ভিডিও গ্যালারি সংগ্রহ।
            </p>
          </header>

          {!galleries || galleries.length === 0 ? (
            <div className="py-16 text-center text-gray-500">
              কোনো গ্যালারি পাওয়া যায়নি।
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {galleries.map((item, idx) => (
                <GalleryMediaCard
                  key={item._id || idx}
                  item={item}
                  index={idx}
                  onSelect={openLightbox}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      <GalleryLightboxModal item={lightboxData} onClose={closeLightbox} />
    </Layout>
  );
}

export async function getStaticProps({ preview = false }) {
  const galleries = await getAllGalleries(preview);
  const settings = await getSiteSettings(preview);
  return {
    props: {
      galleries: galleries || [],
      settings: settings || null,
    },
    revalidate: 3600,
  };
}
