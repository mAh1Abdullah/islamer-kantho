/**
 * @fileoverview Default editorial widget fixtures for Sidebar Feature Banner and Pinned Links.
 * Kept isolated inside the widgets feature so CMS repositories and UI components share
 * a single domain constant source without circular coupling.
 */

/** @type {import("@shared/types/domain.types.js").SidebarFeatureBannerConfig} */
export const DEFAULT_SIDEBAR_FEATURE_BANNER = {
  enabled: true,
  kicker: "বিশেষ প্রকাশনা",
  title: "কুরআন ও সুন্নাহর আলোকে বিশুদ্ধ দ্বীনি জ্ঞানচর্চা",
  description:
    "তাফসীর, হাদীস, সীরাত ও ফিকহ বিষয়ক প্রামাণ্য প্রবন্ধ ও আর্কাইভ একসাথে পড়ুন।",
  ctaText: "আর্কাইভ দেখুন",
  ctaUrl: "/archive",
  image: "/img/banner.jpg",
};

/** @type {import("@shared/types/domain.types.js").PinnedLink[]} */
export const DEFAULT_PINNED_LINKS = [
  {
    id: "quran-com",
    name: "কুরআন.কম",
    nameEn: "Quran.com",
    url: "https://quran.com",
    domain: "quran.com",
    category: "quran-hadith",
    categoryLabel: "কুরআন ও তিলাওয়াত",
    description:
      "আন্তর্জাতিক অনলাইন কুরআন অধ্যয়ন, বাংলা অনুবাদ ও বিশ্বখ্যাত ক্বারিদের তিলাওয়াত।",
  },
  {
    id: "sunnah-com",
    name: "সুন্নাহ.কম",
    nameEn: "Sunnah.com",
    url: "https://sunnah.com",
    domain: "sunnah.com",
    category: "quran-hadith",
    categoryLabel: "সহিহ হাদিস ভাণ্ডার",
    description:
      "বুখারি, মুসলিমসহ সিহাহ সিত্তাহ হাদিসগ্রন্থের প্রামাণিক আন্তর্জাতিক এনসাইক্লোপিডিয়া।",
  },
  {
    id: "hadith-bd",
    name: "হাদিস বিডি",
    nameEn: "HadithBD.com",
    url: "https://www.hadithbd.com",
    domain: "hadithbd.com",
    category: "quran-hadith",
    categoryLabel: "বাংলা হাদিস ও তাফসির",
    description:
      "বাংলা ভাষায় সিহাহ সিত্তাহ ও তাফসির ইবনে কাসীরের বৃহত্তম বাংলা ডাটাবেজ।",
  },
  {
    id: "yaqeen-institute",
    name: "ইয়াক্বীন ইনস্টিটিউট",
    nameEn: "Yaqeen Institute",
    url: "https://yaqeeninstitute.org",
    domain: "yaqeeninstitute.org",
    category: "research",
    categoryLabel: "সমকালীন গবেষণা",
    description:
      "আধুনিক যুগে ইসলামী চিন্তা, বিশ্বাস ও বুদ্ধিবৃত্তিক সংশয় নিরসনের শীর্ষ গবেষণা প্রতিষ্ঠান।",
  },
  {
    id: "islam-qa",
    name: "ইসলাম কিউএ",
    nameEn: "IslamQA.info",
    url: "https://islamqa.info/bn",
    domain: "islamqa.info",
    category: "research",
    categoryLabel: "ফতোয়া ও মাসায়েল",
    description:
      "কুরআন ও সুন্নাহর আলোকে প্রামাণিক ফতোয়া ও ইসলামিক জীবনবিধানের বিশ্বকোষ।",
  },
  {
    id: "shamela",
    name: "আল-মাকতাবা আশ-শামেলা",
    nameEn: "Shamela.ws",
    url: "https://shamela.ws",
    domain: "shamela.ws",
    category: "library",
    categoryLabel: "আরবি ডিজিটাল লাইব্রেরি",
    description:
      "হাজারো প্রাচীন ও আধুনিক আরবি কিতাবের সর্ববৃহৎ আন্তর্জাতিক ইসলামিক ই-লাইব্রেরি।",
  },
  {
    id: "islamic-foundation",
    name: "ইসলামিক ফাউন্ডেশন",
    nameEn: "Islamic Foundation BD",
    url: "http://www.islamicfoundation.gov.bd",
    domain: "islamicfoundation.gov.bd",
    category: "organization",
    categoryLabel: "জাতীয় প্রতিষ্ঠান",
    description:
      "বাংলাদেশ ইসলামিক ফাউন্ডেশনের অফিসিয়াল পোর্টাল, প্রকাশনা ও সেবাসমূহ।",
  },
  {
    id: "al-azhar",
    name: "আল-আজহার পোর্টাল",
    nameEn: "Al-Azhar Egypt",
    url: "https://www.azhar.eg",
    domain: "azhar.eg",
    category: "organization",
    categoryLabel: "ঐতিহাসিক বিশ্ববিদ্যালয়",
    description:
      "বিশ্ববিখ্যাত আল-আজহার আল-শরীফের আন্তর্জাতিক শিক্ষা ও ফতোয়া পোর্টাল।",
  },
  {
    id: "bayyinah",
    name: "বাইয়্যিনাহ টিভি",
    nameEn: "Bayyinah.tv",
    url: "https://bayyinah.tv",
    domain: "bayyinah.tv",
    category: "library",
    categoryLabel: "কুরআনিক ভাষা ও তাদাব্বুর",
    description:
      "কুরআনিক আরবি ভাষা শিক্ষা ও গভীর বিশ্লেষণমূলক তাফসির ভিডিও লেকচার।",
  },
  {
    id: "islamonline",
    name: "ইসলাম অনলাইন",
    nameEn: "IslamOnline.net",
    url: "https://islamonline.net",
    domain: "islamonline.net",
    category: "research",
    categoryLabel: "ইসলামী সংবাদ ও চিন্তা",
    description:
      "মুসলিম বিশ্বের চিন্তা, সংস্কৃতি, সমকালীন জিজ্ঞাসা ও পরিবারের সার্বিক দিকনির্দেশনা।",
  },
  {
    id: "quran-mazid",
    name: "কুরআন মাজীদ বিডি",
    nameEn: "Quran Mazid",
    url: "https://quranmazid.com",
    domain: "quranmazid.com",
    category: "quran-hadith",
    categoryLabel: "বাংলা কুরআন অ্যাপ",
    description:
      "বাংলায় শব্দে শব্দে কুরআন, একাধিক তাফসির ও বিষয়ভিত্তিক আয়াত ভাণ্ডার।",
  },
  {
    id: "dorar",
    name: "আদ-দুরার আস-সানিয়্যাহ",
    nameEn: "Dorar.net",
    url: "https://dorar.net",
    domain: "dorar.net",
    category: "research",
    categoryLabel: "হাদিস তাহকিক ও ফিকহ",
    description:
      "হাদিসের বিশুদ্ধতা যাচাই (তাহকিক) এবং তুলনামূলক ফিকহের আধুনিক বৈজ্ঞানিক এনসাইক্লোপিডিয়া।",
  },
];
