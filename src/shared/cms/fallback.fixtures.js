/**
 * @fileoverview Deterministic Bengali scholarly fallback datasets used when
 * Sanity CMS credentials are unconfigured or offline in local development.
 */

/**
 * Builds a Portable Text block array from plain paragraphs, an optional scriptural citation, and an editorial callout.
 *
 * @param {string[]} paragraphs
 * @param {{arabicText?: string, translation?: string, source?: string}} [verse]
 * @param {{type?: string, title?: string, content?: string}} [callout]
 * @returns {Array<Record<string, any>>}
 */
export const createPortableText = (paragraphs, verse, callout) => {
  /** @type {Array<Record<string, any>>} */
  const blocks = paragraphs.map((text, idx) => ({
    _key: `block-${idx}`,
    _type: "block",
    style: "normal",
    markDefs: [],
    children: [
      {
        _key: `span-${idx}`,
        _type: "span",
        marks: [],
        text,
      },
    ],
  }));

  if (verse) {
    blocks.splice(1, 0, {
      _key: "quran-verse-1",
      _type: "quranVerse",
      arabicText: verse.arabicText,
      translation: verse.translation,
      source: verse.source,
    });
  }

  if (callout) {
    blocks.push({
      _key: "callout-1",
      _type: "callout",
      type: callout.type || "tip",
      title: callout.title,
      content: callout.content,
    });
  }

  return blocks;
};

/** @type {import("@shared/types/domain.types.js").ArticleDetail[]} */
export const MOCK_POSTS = [
  {
    _id: "post-1",
    title: "কুরআন ও সুন্নাহর আলোকে মানবজীবনে তাকওয়া ও আত্মশুদ্ধির গুরুত্ব",
    publishedAt: "2025-02-20T08:00:00Z",
    featured: true,
    recommended: true,
    views: 1420,
    likes: 112,
    commentCount: 9,
    referenceCount: 2,
    category: {
      title: "তাফসীর",
      slug: "tafsir",
    },
    categories: [
      {
        title: "তাফসীর",
        slug: "tafsir",
      },
    ],
    date: {
      createdAt: "2025-02-20T08:00:00Z",
      updatedAt: "2025-02-20T08:00:00Z",
    },
    excerpt:
      "তাকওয়া বা আল্লাহভীতি মুমিনের জীবনের সর্বশ্রেষ্ঠ পাথেয়। পবিত্র কুরআন ও রাসূলুল্লাহ (ﷺ)-এর সুন্নাহর আলোকে আত্মশুদ্ধি অর্জনের উপায় ও তাকওয়ার তাৎপর্য নিয়ে বিস্তারিত আলোচনা।",
    slug: "importance-of-taqwa-in-quran-and-sunnah",
    coverImage: "/img/banner.jpg",
    author: {
      name: "মাওলানা আবদুল হালিম",
      picture: "/img/branding/favicon.png",
    },
    referenceLinks: [
      { title: "সূরা আল-হুজুরাত: আয়াত ১৩ (তাফসীরে ইবনে কাসীর)", url: "" },
      { title: "সহীহ মুসলিম, কিতাবুল বিররি ওয়াস সিলাহ", url: "" },
    ],
    body: createPortableText(
      [
        "ইসলামী শরীয়তে তাকওয়া বা আল্লাহভীতি এমন এক মৌলিক গুণ, যার ওপর মানুষের ইহকালীন কল্যাণ ও পরকালীন মুক্তি নির্ভরশীল। তাকওয়া শব্দের আভিধানিক অর্থ বিরত থাকা, বেঁচে থাকা বা আত্মরক্ষা করা। শরীয়তের পরিভাষায় আল্লাহ তাআলার ভয়ে যাবতীয় গুনাহ ও নিষিদ্ধ কাজ থেকে নিজেকে রক্ষা করে তাঁর আদেশ-নিষেধ মেনে চলার নামই তাকওয়া।",
        "মুমিনের প্রতিটি আমল আল্লাহর দরবারে কবুল হওয়ার জন্য তাকওয়া ও ইখলাস অপরিহার্য শর্ত। বাহ্যিক আমলের চেয়ে অন্তরের বিশুদ্ধতা ও আল্লাহভীতি মহান আল্লাহর কাছে অধিক মূল্যায়নযোগ্য।",
        "আহলে সুন্নাত ওয়াল জামাআতের আক্বীদাহ অনুযায়ী, ইলম অর্জন ও নেককার সালেহীনদের সাহচর্যের মাধ্যমে অন্তরে তাকওয়ার বীজ অঙ্কুরিত হয় এবং নিয়মিত ফরজ ইবাদতের পাশাপাশি নফল ইবাদত ও জিকিরের মাধ্যমে তা পূর্ণতা লাভ করে।",
      ],
      {
        arabicText: "إِنَّ أَكْرَمَكُمْ عِندَ اللَّهِ أَتْقَاكُمْ ۚ إِنَّ اللَّهَ عَلِيمٌ خَبِيرٌ",
        translation:
          "নিশ্চয়ই আল্লাহর কাছে তোমাদের মধ্যে সবচেয়ে মর্যাদাবান সেই ব্যক্তি, যে তোমাদের মধ্যে সবচেয়ে বেশি তাকওয়াবান। নিশ্চয়ই আল্লাহ সর্বজ্ঞ, সম্যক অবহিত।",
        source: "সূরা আল-হুজুরাত: আয়াত ১৩",
      },
      {
        type: "tip",
        title: "তাকওয়া অর্জনের মূল চাবিকাঠি",
        content:
          "প্রতিদিনের আমলের মুহাসাবা (আত্মসমালোচনা), হালাল রিজিক অন্বেষণ এবং সুন্নাহর পূর্ণ অনুসরণ মানুষকে প্রকৃত মুত্তাকী হিসেবে গড়ে তোলে।",
      }
    ),
  },
  {
    _id: "post-2",
    title: "হাদীস শরীফ সংকলন ও সংরক্ষণে সাহাবায়ে কেরাম ও মুহাদ্দিসগণের অবদান",
    publishedAt: "2025-02-18T10:30:00Z",
    featured: true,
    recommended: true,
    views: 1680,
    likes: 138,
    commentCount: 14,
    referenceCount: 2,
    category: {
      title: "হাদীস",
      slug: "hadith",
    },
    categories: [
      {
        title: "হাদীস",
        slug: "hadith",
      },
    ],
    date: {
      createdAt: "2025-02-18T10:30:00Z",
      updatedAt: "2025-02-18T10:30:00Z",
    },
    excerpt:
      "রাসূলুল্লাহ (ﷺ)-এর পবিত্র বাণী, কর্ম ও অনুমোদন কীভাবে শতাব্দীর পর শতাব্দী বিশুদ্ধ সনদের মাধ্যমে সংরক্ষিত হয়েছে, তার প্রামাণ্য ঐতিহাসিক বিবরণ।",
    slug: "history-of-hadith-preservation",
    coverImage: "/img/img1.jpg",
    author: {
      name: "মুহাদ্দিস আবু তাহের মুহাম্মদ",
      picture: "/img/branding/favicon.png",
    },
    referenceLinks: [
      { title: "মুকাদ্দিমা ইবনুস সালাহ", url: "" },
      { title: "তাদরীবুর রাবী - ইমাম সুয়ূতী (রহ.)", url: "" },
    ],
    body: createPortableText(
      [
        "পবিত্র কুরআনের পরই ইসলামী শরীয়তের দ্বিতীয় প্রধান উৎস হলো রাসূলুল্লাহ (ﷺ)-এর সুন্নাহ ও হাদীস। রাসূলুল্লাহ (ﷺ)-এর জীবদ্দশাতেই সাহাবায়ে কেরাম (রা.) অসাধারণ স্মৃতিশক্তি ও লিপিবদ্ধকরণের মাধ্যমে হাদীস সংরক্ষণ শুরু করেন।",
        "পরবর্তীতে তাবেঈন ও তাবে-তাবেঈনদের যুগে ‘ইলমুল জারহ ওয়াত তা’দীল’ এবং ‘আসমাউর রিজাল’ নামক অনন্য শাস্ত্রের উদ্ভাবন ঘটে, যার মাধ্যমে প্রতিটি বর্ণনাকারীর জীবন, সততা ও স্মৃতিশক্তি সূক্ষ্মভাবে যাচাই করা হয়েছে।",
      ],
      {
        arabicText: "نَضَّرَ اللَّهُ امْرَأً سَمِعَ مِنَّا حَدِيثًا فَحَفِظَهُ حَتَّى يُبَلِّغَهُ غَيْرَهُ",
        translation:
          "আল্লাহ সেই ব্যক্তির চেহারা উজ্জ্বল করুন, যে আমাদের থেকে কোনো হাদীস শুনে তা মুখস্থ করেছে এবং অন্যের কাছে তা পৌঁছে দিয়েছে।",
        source: "সুনানে তিরমিযী: ২৬৫৬",
      }
    ),
  },
  {
    _id: "post-3",
    title: "সীরাতে রাসূল (ﷺ)-এর আলোকে সম্প্রীতি ও ন্যায়ভিত্তিক সমাজ বিনির্মাণ",
    publishedAt: "2025-02-16T09:15:00Z",
    featured: true,
    recommended: true,
    views: 2890,
    likes: 245,
    commentCount: 24,
    referenceCount: 2,
    category: {
      title: "সীরাত",
      slug: "sirath",
    },
    categories: [
      {
        title: "সীরাত",
        slug: "sirath",
      },
    ],
    date: {
      createdAt: "2025-02-16T09:15:00Z",
      updatedAt: "2025-02-16T09:15:00Z",
    },
    excerpt:
      "মদীনা সনদ থেকে বিদায় হজ্জের ভাষণ—নবী করীম (ﷺ) কীভাবে একটি বিভক্ত সমাজকে ভ্রাতৃত্ব, ইনসাফ ও মানবিক মর্যাদার আদর্শে রূপান্তর করেছিলেন।",
    slug: "sirat-un-nabi-ideal-society",
    coverImage: "/img/img2.jpg",
    author: {
      name: "ড. মুহাম্মদ সাইফুল্লাহ",
      picture: "/img/branding/favicon.png",
    },
    referenceLinks: [
      { title: "সীরাতে ইবনে হিশাম", url: "" },
      { title: "আর-রাহীকুল মাখতূম", url: "" },
    ],
    body: createPortableText(
      [
        "বিশ্বমানবতার মুক্তির দিশারী সাইয়্যিদুল মুরসালীন হযরত মুহাম্মদ মোস্তফা (ﷺ)-এর পবিত্র জীবনচরিত কেবল ঐতিহাসিক ঘটনাপ্রবাহ নয়; বরং তা সর্বকালের মানুষের জন্য পূর্ণাঙ্গ জীবনাদর্শ।",
        "হিজরতের পর মদীনা মুনাওয়ারায় আনসার ও মুহাজিরদের মাঝে ভ্রাতৃত্বের বন্ধন স্থাপন এবং মদীনা সনদের মাধ্যমে সকল সম্প্রদায়ের মানুষের নিরাপত্তা ও সুবিচার নিশ্চিত করা মানব ইতিহাসের এক অনন্য মাইলফলক।",
      ],
      {
        arabicText: "لَّقَدْ كَانَ لَكُمْ فِي رَسُولِ اللَّهِ أُسْوَةٌ حَسَنَةٌ",
        translation: "নিশ্চয়ই তোমাদের জন্য আল্লাহর রাসূলের মধ্যে রয়েছে উত্তম আদর্শ।",
        source: "সূরা আল-আহযাব: আয়াত ২১",
      }
    ),
  },
  {
    _id: "post-4",
    title: "আহলে সুন্নাত ওয়াল জামাআতের মূলনীতি ও বিশুদ্ধ ইসলামী আক্বীদাহর পরিচয়",
    publishedAt: "2025-02-14T14:00:00Z",
    featured: true,
    recommended: true,
    views: 2150,
    likes: 184,
    commentCount: 18,
    referenceCount: 1,
    category: {
      title: "আকাঈদ",
      slug: "aqaidh",
    },
    categories: [
      {
        title: "আকাঈদ",
        slug: "aqaidh",
      },
      {
        title: "ঈমান",
        slug: "iman",
      },
    ],
    date: {
      createdAt: "2025-02-14T14:00:00Z",
      updatedAt: "2025-02-14T14:00:00Z",
    },
    excerpt:
      "সাহাবায়ে কেরাম ও সালাফে সালেহীনদের অনুসৃত মধ্যমপন্থী আক্বীদাহ এবং চরমপন্থা ও শৈথিল্যবাদ থেকে মুক্ত বিশুদ্ধ ঈমানের মৌলিক ধারা।",
    slug: "ahle-sunnat-wal-jamaat-aqidah",
    coverImage: "/img/banner.jpg",
    author: {
      name: "মাওলানা আবদুল হালিম",
      picture: "/img/branding/favicon.png",
    },
    referenceLinks: [
      { title: "আল-আকীদাতুত তাহাবিয়্যাহ - ইমাম আবু জাফর তাহাবী (রহ.)", url: "" },
    ],
    body: createPortableText([
      "ঈমান ও আমলের বিশুদ্ধতার জন্য সর্বপ্রথম প্রয়োজন সঠিক আক্বীদাহ। রাসূলুল্লাহ (ﷺ) ও তাঁর সাহাবায়ে কেরাম যে পথ ও মতের ওপর প্রতিষ্ঠিত ছিলেন, সেই মূলধারার নামই আহলে সুন্নাত ওয়াল জামাআত।",
      "ইসলামের ইতিহাসে যখনই কোনো ভ্রান্ত মতবাদের উদ্ভব হয়েছে, তখনই আহলে সুন্নাত ওয়াল জামাআতের ইমাম ও আলেমগণ কুরআন ও সুন্নাহর অকাট্য দলিলের মাধ্যমে ঈমানের সঠিক রূপরেখা উম্মাহর সামনে তুলে ধরেছেন।",
    ]),
  },
  {
    _id: "post-5",
    title: "সালাতে একাগ্রতা ও খুশু-খুজু অর্জনের কার্যকর উপায়সমূহ",
    publishedAt: "2025-02-12T07:45:00Z",
    featured: true,
    recommended: true,
    views: 980,
    likes: 76,
    commentCount: 6,
    referenceCount: 0,
    category: {
      title: "সালাত",
      slug: "salath",
    },
    categories: [
      {
        title: "সালাত",
        slug: "salath",
      },
      {
        title: "তাহারাত",
        slug: "taharath",
      },
    ],
    date: {
      createdAt: "2025-02-12T07:45:00Z",
      updatedAt: "2025-02-12T07:45:00Z",
    },
    excerpt:
      "নামাজে মনোযোগ ধরে রাখা এবং আল্লাহর সামনে দাঁড়ানোর অনুভূতি জাগ্রত করার জন্য কুরআন-হাদীস ও আউলিয়ায়ে কেরামের নির্দেশিত আমল।",
    slug: "khushu-in-salat-guide",
    coverImage: "/img/img1.jpg",
    author: {
      name: "মুফতি রফিকুল ইসলাম",
      picture: "/img/branding/favicon.png",
    },
    referenceLinks: [],
    body: createPortableText([
      "সালাত বা নামাজ মুমিনের মিরাজ। ঈমানের পর ইসলামের সবচেয়ে গুরুত্বপূর্ণ স্তম্ভ হলো সালাত। কিন্তু সালাতের প্রকৃত রূহ বা প্রাণ হলো খুশু ও খুজু অর্থাৎ অন্তরের বিনয় ও একাগ্রতা।",
      "উত্তমরূপে অজু করা, আজানের জবাব দেওয়া, তিলাওয়াতের অর্থ অনুধাবন করা এবং রুকু-সিজদায় ধীরস্থিরতা বজায় রাখার মাধ্যমে সালাতে খুশু অর্জন করা সহজ হয়।",
    ]),
  },
  {
    _id: "post-6",
    title: "সুখী ও আদর্শ পরিবার গঠনে ইসলামের কালজয়ী দিকনির্দেশনা",
    publishedAt: "2025-02-10T11:20:00Z",
    featured: true,
    recommended: true,
    views: 1210,
    likes: 94,
    commentCount: 8,
    referenceCount: 0,
    category: {
      title: "পারিবারিক জীবন",
      slug: "paribarik-jibon",
    },
    categories: [
      {
        title: "পারিবারিক জীবন",
        slug: "paribarik-jibon",
      },
      {
        title: "খাতুন",
        slug: "khatun",
      },
    ],
    date: {
      createdAt: "2025-02-10T11:20:00Z",
      updatedAt: "2025-02-10T11:20:00Z",
    },
    excerpt:
      "পারস্পরিক শ্রদ্ধা, ভালোবাসা, সহনশীলতা ও সন্তানদের দ্বীনি শিক্ষার মাধ্যমে একটি জান্নাতি পরিবার গড়ে তোলার ইসলামী রূপরেখা।",
    slug: "islamic-family-life-guidelines",
    coverImage: "/img/img2.jpg",
    author: {
      name: "মুহাদ্দিস আবু তাহের মুহাম্মদ",
      picture: "/img/branding/favicon.png",
    },
    referenceLinks: [],
    body: createPortableText([
      "পরিবার হলো মানবসমাজের মূল ভিত্তি। ইসলাম পারিবারিক বন্ধনকে অত্যন্ত পবিত্র ও মর্যাদাপূর্ণ ঘোষণা করেছে। স্বামী-স্ত্রীর পারস্পরিক অধিকার, পিতা-মাতার প্রতি সদাচরণ এবং সন্তানদের আদর্শিক তারবিয়াত একটি সুস্থ সমাজের পূর্বশর্ত।",
    ]),
  },
  {
    _id: "post-7",
    title: "ইসলামে তাসাওউফ ও আউলিয়ায়ে কেরামের জীবনাদর্শ: একটি তাত্ত্বিক বিশ্লেষণ",
    publishedAt: "2025-02-08T16:00:00Z",
    featured: true,
    recommended: true,
    views: 2410,
    likes: 205,
    commentCount: 19,
    referenceCount: 0,
    category: {
      title: "তাসাওউফ",
      slug: "tasauf",
    },
    categories: [
      {
        title: "তাসাওউফ",
        slug: "tasauf",
      },
      {
        title: "আউলিয়া",
        slug: "awliya",
      },
    ],
    date: {
      createdAt: "2025-02-08T16:00:00Z",
      updatedAt: "2025-02-08T16:00:00Z",
    },
    excerpt:
      "হাদীসে জিবরীলে বর্ণিত ‘ইহসান’ ও আত্মার ব্যাধিসমূহ দূর করে আল্লাহর নৈকট্য অর্জনে শরীয়তসম্মত তাসাওউফের ভূমিকা।",
    slug: "tasawwuf-and-spiritual-purification",
    coverImage: "/img/banner.jpg",
    author: {
      name: "মাওলানা আবদুল হালিম",
      picture: "/img/branding/favicon.png",
    },
    referenceLinks: [],
    body: createPortableText([
      "হাদীসে জিবরীলে দ্বীনের তিনটি স্তর বর্ণিত হয়েছে—ইসলাম, ঈমান ও ইহসান। আল্লাহর ইবাদত এমনভাবে করা যেন বান্দা আল্লাহকে দেখছে, আর তা সম্ভব না হলে এই দৃঢ় বিশ্বাস রাখা যে আল্লাহ তাকে দেখছেন—এই উচ্চতর আধ্যাত্মিক স্তরই তাসাওউফের মূল প্রতিপাদ্য।",
    ]),
  },
  {
    _id: "post-8",
    title: "দারিদ্র্য বিমোচন ও অর্থনৈতিক সাম্য প্রতিষ্ঠায় যাকাত ও ইসলামি অর্থনীতির ভূমিকা",
    publishedAt: "2025-02-05T12:00:00Z",
    featured: false,
    recommended: false,
    views: 740,
    likes: 48,
    commentCount: 4,
    referenceCount: 0,
    category: {
      title: "ইসলামি অর্থনীতি",
      slug: "islamic-orthonithi",
    },
    categories: [
      {
        title: "ইসলামি অর্থনীতি",
        slug: "islamic-orthonithi",
      },
      {
        title: "যাকাত",
        slug: "jakath",
      },
    ],
    date: {
      createdAt: "2025-02-05T12:00:00Z",
      updatedAt: "2025-02-05T12:00:00Z",
    },
    excerpt:
      "সুদমুক্ত অর্থনীতি, হালাল ব্যবসা-বাণিজ্য ও যাকাত ভিত্তিক সম্পদ বণ্টন কীভাবে সমাজে অর্থনৈতিক বৈষম্য দূর করে।",
    slug: "islamic-economics-and-zakat-system",
    coverImage: "/img/img1.jpg",
    author: {
      name: "মুফতি রফিকুল ইসলাম",
      picture: "/img/branding/favicon.png",
    },
    referenceLinks: [],
    body: createPortableText([
      "ইসলাম সম্পদকে কেবল ধনীদের মাঝে পুঞ্জীভূত না রেখে সমাজের সকল স্তরে প্রবাহিত করার নির্দেশ দিয়েছে। যাকাত কোনো অনুগ্রহ নয়, বরং ধনীদের সম্পদে দরিদ্র ও বঞ্চিত মানুষের আল্লাহ প্রদত্ত অধিকার।",
    ]),
  },
  {
    _id: "post-9",
    title: "জ্ঞান অন্বেষণে শিক্ষার্থীদের আদব, সময় ব্যবস্থাপনা ও সাফল্যের মূলমন্ত্র",
    publishedAt: "2025-02-02T09:00:00Z",
    featured: false,
    recommended: false,
    views: 620,
    likes: 35,
    commentCount: 3,
    referenceCount: 0,
    category: {
      title: "পরামর্শ",
      slug: "poramorsho",
    },
    categories: [
      {
        title: "পরামর্শ",
        slug: "poramorsho",
      },
      {
        title: "শিক্ষাঙ্গন",
        slug: "shikkhangon",
      },
    ],
    date: {
      createdAt: "2025-02-02T09:00:00Z",
      updatedAt: "2025-02-02T09:00:00Z",
    },
    excerpt:
      "দ্বীনি ও জাগতিক শিক্ষায় উৎকর্ষ অর্জনের জন্য সালাফে সালেহীনদের অধ্যবসায়, শিক্ষকের প্রতি শ্রদ্ধা ও সময়ের সদ্ব্যবহার।",
    slug: "student-time-management-and-ilm",
    coverImage: "/img/img2.jpg",
    author: {
      name: "ড. মুহাম্মদ সাইফুল্লাহ",
      picture: "/img/branding/favicon.png",
    },
    referenceLinks: [],
    body: createPortableText([
      "ইলম বা জ্ঞান অর্জন প্রতিটি নর-নারীর ওপর ফরজ। প্রকৃত জ্ঞান কেবল তথ্যের সমষ্টি নয়, বরং তা মানুষের চরিত্র ও কর্মকে আলোকিত করে।",
    ]),
  },
];

export const MOCK_CATEGORIES = [
  { _id: "cat-1", title: "তাফসীর", slug: "tafsir" },
  { _id: "cat-2", title: "হাদীস", slug: "hadith" },
  { _id: "cat-3", title: "সীরাত", slug: "sirath" },
  { _id: "cat-4", title: "আকাঈদ", slug: "aqaidh" },
  { _id: "cat-5", title: "সালাত", slug: "salath" },
];

/** @type {import("@shared/types/domain.types.js").GalleryItem[]} */
export const MOCK_GALLERIES = [
  {
    _id: "gallery-1",
    title: "ইসলামের কন্ঠ প্রচ্ছদ চিত্র",
    slug: "islamer-kantho-banner",
    mediaType: "image",
    caption: "বাংলা ভাষায় বিশুদ্ধ ইসলামী জ্ঞানের ক্ষেত্র",
    videoUrl: "",
    image: "/img/banner.jpg",
  },
  {
    _id: "gallery-2",
    title: "ইসলামী স্থাপত্য ও ঐতিহ্য",
    slug: "islamic-heritage-1",
    mediaType: "image",
    caption: "ঐতিহাসিক মসজিদ ও ইসলামী শিল্পকলা",
    videoUrl: "",
    image: "/img/img1.jpg",
  },
  {
    _id: "gallery-3",
    title: "কুরআন ও দ্বীনি শিক্ষা",
    slug: "quran-education-gallery",
    mediaType: "image",
    caption: "বিশুদ্ধ ইলম ও আমলের প্রসার",
    videoUrl: "",
    image: "/img/img2.jpg",
  },
];

export const MOCK_PAGES = [
  {
    _id: "page-amader-porichithi",
    title: "আমাদের পরিচিতি",
    slug: "amader-porichithi",
    body: createPortableText([
      "‘ইসলামের কন্ঠ’ বাংলা ভাষায় বিশুদ্ধ ইসলামী জ্ঞান, গবেষণা ও সাহিত্য চর্চার একটি নির্ভরযোগ্য অনলাইন প্লাটফর্ম। পবিত্র কুরআন, সহীহ সুন্নাহ এবং আহলে সুন্নাত ওয়াল জামাআতের আক্বীদাহ ও আদর্শের আলোকে সর্বস্তরের পাঠকের কাছে ইসলামের শাশ্বত বাণী পৌঁছে দেওয়াই আমাদের মূল লক্ষ্য।",
      "বিজ্ঞ ওলামায়ে কেরাম, মুহাদ্দিস, মুফাসসির ও গবেষকগণের তত্ত্বাবধানে আমরা নিয়মিত তাফসীর, হাদীস, সীরাত, ফিকহ, তাসাওউফ ও সমসাময়িক বিষয়ে প্রামাণ্য প্রবন্ধ প্রকাশ করে থাকি।",
    ]),
  },
  {
    _id: "page-sompadokiyo",
    title: "সম্পাদকীয় নীতিমালা",
    slug: "sompadokiyo",
    body: createPortableText([
      "ইসলামের কন্ঠে প্রকাশিত প্রতিটি প্রবন্ধ ও নিবন্ধ কুরআন-সুন্নাহর মূলনীতি এবং সালাফে সালেহীনদের অনুসৃত মানহাজ অনুযায়ী সম্পাদনা করা হয়। কোনো দলীয় বা গোষ্ঠীগত বিতর্ক নয়, বরং দলিলভিত্তিক বিশুদ্ধ ইলম ও উম্মাহর ঐক্যই আমাদের সম্পাদনার মূল ভিত্তি।",
    ]),
  },
  {
    _id: "page-lekha-patanur-niyomaboli",
    title: "লেখা পাঠানোর নিয়মাবলী",
    slug: "lekha-patanur-niyomaboli",
    body: createPortableText([
      "ইসলামের কন্ঠে প্রবন্ধ পাঠাতে হলে লেখাটি অবশ্যই মৌলিক, বিশুদ্ধ বাংলা বানানরীতি অনুসৃত এবং কুরআন-হাদীসের সঠিক তথ্যসূত্র (রেফারেন্স) সমৃদ্ধ হতে হবে। ইউনিকোড ফন্টে টাইপ করে আমাদের ইমেইল ঠিকানায় লেখা পাঠাতে পারেন।",
    ]),
  },
  {
    _id: "page-jugajuger-maddyom",
    title: "যোগাযোগের মাধ্যম",
    slug: "jugajuger-maddyom",
    body: createPortableText([
      "যেকোনো পরামর্শ, প্রশ্ন বা লেখা পাঠাতে আমাদের সাথে যোগাযোগ করুন: ইমেইল: islamerkantho@gmail.com | ঢাকা, বাংলাদেশ।",
    ]),
  },
];
