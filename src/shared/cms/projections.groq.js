/**
 * @fileoverview Reusable GROQ field projections for Sanity CMS queries.
 * Keeps card payloads lean by omitting Portable Text bodies and heavy SEO blobs.
 */

export const POST_CARD_FIELDS = `
  _id,
  title,
  publishedAt,
  featured,
  recommended,
  views,
  likes,
  'commentCount': count(*[_type == "comment" && post._ref == ^._id && approved == true]),
  'referenceCount': count(references),
  'category': categories[0]-> {
    title,
    'slug': slug.current
  },
  'date': {
    'createdAt': _createdAt,
    'updatedAt': _updatedAt
  },
  excerpt,
  'slug': slug.current,
  'coverImage': mainImage,
  'author': author->{name, 'picture': image.asset->url}
`;

export const POST_DETAIL_FIELDS = `
  _id,
  title,
  publishedAt,
  'category': categories[]-> {
    title,
    'slug': slug.current
  },
  'date': {
    'createdAt': _createdAt,
    'updatedAt': _updatedAt
  },
  excerpt,
  'slug': slug.current,
  'coverImage': mainImage,
  'author': author->{name, 'picture': image.asset->url, designation},
  references,
  'seo': seo {
    metaTitle,
    metaDescription,
    keywords,
    'ogImageUrl': ogImage.asset->url,
    noIndex
  },
`;
