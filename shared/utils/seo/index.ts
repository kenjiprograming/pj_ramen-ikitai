export {
  buildArticleDescription,
  buildRamenDescription,
  RAMEN_FALLBACK_IMAGE_PATH,
  SITE_NAME,
} from './format.ts'

export {
  buildNoIndexHead,
  buildPageHead,
  buildSearchSeo,
} from './head.ts'

export type {
  PageHeadConfig,
  PageHeadLinkTag,
  PageHeadMetaTag,
  PageHeadScriptTag,
  PageSeoInput,
  SearchSeoResult,
} from './head.ts'

export {
  buildArticleJsonLd,
  buildRestaurantJsonLd,
} from './jsonLd.ts'
