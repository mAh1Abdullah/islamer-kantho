import SEO from "../components/SEO";
import Link from "next/link";
import Layout from "../components/Layout";

const Error404Page = () => {
  return (
    <>
      <SEO title="পৃষ্ঠা পাওয়া যায়নি (404)" noindex={true} />

      <Layout>
        <section className="py-16 md:py-24 px-4 bg-[#FAF8F5]">
          <div className="max-w-xl mx-auto text-center rounded-2xl border border-[#E2D9C8] bg-white p-8 md:p-12 shadow-xs">
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full border border-secondary/40 bg-primary/5 text-3xl font-bold text-primary">
              !
            </div>
            <h1 className="text-2xl md:text-3xl font-bold text-slate-900 mb-3">
              দুঃখিত! পৃষ্ঠাটি পাওয়া যায়নি (৪০৪)
            </h1>
            <p className="text-sm md:text-base text-slate-600 leading-relaxed mb-6">
              আপনি যে পৃষ্ঠাটি অনুসন্ধান করছেন তা খুঁজে পাওয়া যায়নি। অনুগ্রহ করে
              লিংকটি সঠিক কি না তা যাচাই করুন।
            </p>
            <Link
              href="/"
              className="inline-flex items-center justify-center rounded-lg bg-primary px-6 py-2.5 text-sm font-bold text-secondary hover:bg-[#033b3b] transition-colors no-underline"
            >
              মূল পাতায় ফিরে যান
            </Link>
          </div>
        </section>
      </Layout>
    </>
  );
};

export default Error404Page;
