import Head from "next/head";
import Link from "next/link";
import Layout from "../components/Layout";

const ErrorPage = ({ statusCode }) => {
  const code = statusCode || 500;

  return (
    <>
      <Head>
        <title>{`Error ${code} | ইসলামের কন্ঠ`}</title>
      </Head>

      <Layout>
        <section className="py-16 md:py-24 px-4 bg-[#FAF8F5]">
          <div className="max-w-xl mx-auto text-center rounded-2xl border border-[#E2D9C8] bg-white p-8 md:p-12 shadow-xs">
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full border border-secondary/40 bg-primary/5 text-3xl font-bold text-primary">
              !
            </div>

            <h1 className="text-2xl md:text-3xl font-bold text-slate-900 mb-3">
              ত্রুটি {code}
            </h1>
            <p className="text-sm md:text-base text-slate-600 leading-relaxed mb-6">
              দুঃখিত, এই পৃষ্ঠাটি সাময়িকভাবে অনুপলব্ধ অথবা সরানো হয়েছে।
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

ErrorPage.getInitialProps = ({ res, err }) => {
  const statusCode = res ? res.statusCode : err ? err.statusCode : 404;
  return { statusCode };
};

export default ErrorPage;
