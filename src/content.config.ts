import { defineCollection } from 'astro:content'
import { z } from 'astro/zod'
import { glob } from 'astro/loaders'
import { refSlug } from './utils/refs'

/**
 * Content layout: every localized collection is split by language folder
 * (pl/, de/, en/). The entry id therefore starts with the locale,
 * e.g. `pl/home`, `de/home`. Polish is the source language; DE/EN files are
 * produced by scripts/translate.mjs and may be locked against overwriting
 * with `translationLocked: true`.
 *
 * Cross-collection links (category, FAQ items, offers...) are Pages CMS
 * `reference` fields. They store a repo path; `ref` reduces it to the slug.
 */
export const LOCALES = ['pl', 'de', 'en'] as const

/** Fields shared by every translatable entry (used by the translation script). */
const translation = {
  /** Set to true after hand-editing a DE/EN file so CI never overwrites it. */
  translationLocked: z.boolean().default(false),
  /** Hash of the PL source this file was translated from (written by CI). */
  sourceHash: z.string().optional(),
}

/** A reference to another entry, resolved to its slug. */
const ref = z.string().transform(refSlug)
const refs = z.array(ref).default([])

const settings = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/settings' }),
  schema: z.object({
    businessName: z.string(),
    legalName: z.string().optional(),
    nip: z.string().optional(),
    email: z.string().email(),
    phone: z.string().optional(),
    address: z.object({
      street: z.string(),
      postalCode: z.string(),
      city: z.string().default('Szczecin'),
      country: z.string().default('PL'),
    }),
    areaServed: z
      .array(z.string())
      .default(['Szczecin', 'Police', 'Stargard', 'Pasewalk', 'Schwedt', 'Berlin']),
    social: z
      .object({
        instagram: z.string().url().optional(),
        facebook: z.string().url().optional(),
        tiktok: z.string().url().optional(),
      })
      .default({}),
  }),
})

/** Per-language site chrome: navigation, announcement bar, footer, SEO defaults. */
const site = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/content/site' }),
  schema: z.object({
    navigation: z
      .array(z.object({ label: z.string(), href: z.string() }))
      .default([]),
    announcement: z
      .object({
        enabled: z.boolean().default(false),
        text: z.string().default(''),
        href: z.string().optional(),
      })
      .default({ enabled: false, text: '' }),
    footerText: z.string().default(''),
    defaultDescription: z.string().default(''),
    ...translation,
  }),
})

/** Dynamic portfolio/gallery categories. The filename is the slug. */
const categories = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/categories' }),
  schema: ({ image }) =>
    z.object({
      name: z.string(),
      description: z.string().optional(),
      image: image().optional(),
      imageAlt: z.string().optional(),
      order: z.number().default(0),
      ...translation,
    }),
})

const faq = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/faq' }),
  schema: z.object({
    question: z.string(),
    order: z.number().default(0),
    ...translation,
  }),
})

const testimonials = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/testimonials' }),
  schema: z.object({
    author: z.string(),
    context: z.string().optional(),
    quote: z.string(),
    order: z.number().default(0),
    ...translation,
  }),
})

const portfolio = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/portfolio' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      category: ref,
      image: image(),
      // WCAG 1.1.1: alt text is mandatory for every photo.
      alt: z.string().min(5, 'Describe the photo for screen readers'),
      date: z.coerce.date().optional(),
      order: z.number().default(0),
      ...translation,
    }),
})

export const OFFER_PILLARS = ['wedding', 'lessons', 'training', 'sfx'] as const

const offer = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/offer' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      pillar: z.enum(OFFER_PILLARS),
      summary: z.string(),
      image: image().optional(),
      imageAlt: z.string().optional(),
      voucherAvailable: z.boolean().default(false),
      packages: z
        .array(
          z.object({
            name: z.string(),
            price: z.number().nonnegative().optional(),
            currency: z.string().default('PLN'),
            duration: z.string().optional(),
            description: z.string().optional(),
          }),
        )
        .default([]),
      order: z.number().default(0),
      ...translation,
    }),
})

const legal = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/legal' }),
  // Legal texts are never machine-translated, so no translation fields.
  schema: z.object({
    title: z.string(),
    description: z.string(),
    updated: z.coerce.date(),
  }),
})

/**
 * Page builder blocks. The block type is stored in `_block` (Pages CMS default),
 * so each Astro block component maps 1:1 to a variant below.
 */
const blocks = (image: () => z.ZodTypeAny) =>
  z.discriminatedUnion('_block', [
    z.object({
      _block: z.literal('hero'),
      heading: z.string(),
      subheading: z.string().optional(),
      image: image().optional(),
      imageAlt: z.string().optional(),
      ctaLabel: z.string().optional(),
      ctaHref: z.string().optional(),
    }),
    z.object({
      _block: z.literal('textImage'),
      heading: z.string().optional(),
      body: z.string(),
      image: image().optional(),
      imageAlt: z.string().optional(),
      imagePosition: z.enum(['left', 'right']).default('right'),
    }),
    z.object({
      _block: z.literal('serviceCards'),
      heading: z.string().optional(),
      cards: z
        .array(
          z.object({
            title: z.string(),
            text: z.string().optional(),
            image: image().optional(),
            imageAlt: z.string().optional(),
            linkLabel: z.string().optional(),
            linkHref: z.string().optional(),
          }),
        )
        .default([]),
    }),
    z.object({
      _block: z.literal('packages'),
      heading: z.string().optional(),
      offers: refs,
      showPrices: z.boolean().default(true),
    }),
    z.object({
      _block: z.literal('gallery'),
      heading: z.string().optional(),
      // Empty = all categories.
      category: ref.optional(),
      limit: z.number().optional(),
      showFilters: z.boolean().default(true),
    }),
    z.object({
      _block: z.literal('faq'),
      heading: z.string().optional(),
      items: refs,
    }),
    z.object({
      _block: z.literal('testimonials'),
      heading: z.string().optional(),
      items: refs,
    }),
    z.object({
      _block: z.literal('cta'),
      heading: z.string(),
      text: z.string().optional(),
      buttonLabel: z.string(),
      buttonHref: z.string(),
      style: z.enum(['primary', 'secondary']).default('primary'),
    }),
    z.object({
      _block: z.literal('contactInfo'),
      heading: z.string().optional(),
      hours: z.string().optional(),
      showForm: z.boolean().default(true),
    }),
    z.object({
      _block: z.literal('bookingWindow'),
      heading: z.string(),
      text: z.string().optional(),
      opensAt: z.coerce.date().optional(),
      closesAt: z.coerce.date().optional(),
      buttonLabel: z.string().optional(),
      buttonHref: z.string().optional(),
    }),
  ])

const pages = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/pages' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      description: z.string().max(170, 'Keep meta descriptions under ~160 characters'),
      heroImage: image().optional(),
      heroImageAlt: z.string().optional(),
      blocks: z.array(blocks(image)).default([]),
      ...translation,
    }),
})

// Legacy starter collection, removed once the portfolio pages are rebuilt.
const projects = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    author: z.string(),
    description: z.string(),
    tags: z.array(z.string()).default([]),
  }),
})

export const collections = {
  settings,
  site,
  categories,
  faq,
  testimonials,
  portfolio,
  offer,
  legal,
  pages,
  projects,
}
