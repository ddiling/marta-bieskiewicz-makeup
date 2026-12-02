import { getCollection, getEntry } from 'astro:content'
import type { Lang } from '../i18n/ui'

const inLang = (id: string, lang: Lang) => id.startsWith(`${lang}/`)
/** `pl/home` -> `home`. The slug is shared across languages. */
export const slugOf = (id: string) => id.split('/').slice(1).join('/')

const byOrder = <T extends { data: { order: number } }>(list: T[]) =>
  [...list].sort((a, b) => a.data.order - b.data.order)

/** Keep the order the editor picked in the CMS. */
const pick = <T extends { id: string }>(list: T[], slugs: string[]) =>
  slugs.map((s) => list.find((e) => slugOf(e.id) === s)).filter((e): e is T => !!e)

export const getSettings = async () => (await getEntry('settings', 'global'))?.data

export const getCategories = async (lang: Lang) =>
  byOrder(await getCollection('categories', (e) => inLang(e.id, lang)))

export const getPortfolio = async (lang: Lang) =>
  byOrder(await getCollection('portfolio', (e) => inLang(e.id, lang)))

export const getOffers = async (lang: Lang, slugs: string[]) =>
  pick(await getCollection('offer', (e) => inLang(e.id, lang)), slugs)

export const getFaq = async (lang: Lang, slugs: string[]) =>
  pick(await getCollection('faq', (e) => inLang(e.id, lang)), slugs)

export const getTestimonials = async (lang: Lang, slugs: string[]) =>
  pick(await getCollection('testimonials', (e) => inLang(e.id, lang)), slugs)

export const getPages = async (lang: Lang) =>
  await getCollection('pages', (e) => inLang(e.id, lang))
