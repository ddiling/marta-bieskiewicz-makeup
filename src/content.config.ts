import { defineCollection } from 'astro:content'
import { z } from 'astro/zod'
import { glob } from 'astro/loaders'

/**
 * Content layout: every localized collection is split by language folder
 * (pl/, de/, en/). The entry id therefore starts with the locale,
 * e.g. `pl/home`, `de/home`. Polish is the source language; DE/EN files are
 * produced by scripts/translate.mjs and may be locked against overwriting
 * with `translationLocked: true`.
 */
export const LOCALES = ['pl', 'de', 'en'] as const

/** Fields shared by every translatable entry (used by the translation script). */
const translation = {
  /** Set to true after hand-editing a DE/EN file so CI never overwrites it. */
  translationLocked: z.boolean().default(false),
  /** Hash of the PL source this file was translated from (written by CI). */
  sourceHash: z.string().optional(),
}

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

const pages = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/pages' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      description: z.string().max(170, 'Keep meta descriptions under ~160 characters'),
      heroImage: image().optional(),
      heroImageAlt: z.string().optional(),
      ...translation,
    }),
})

export const PORTFOLIO_CATEGORIES = ['makeup', 'commercial', 'sfx'] as const

const portfolio = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/portfolio' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      category: z.enum(PORTFOLIO_CATEGORIES),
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

export const collections = { settings, pages, portfolio, offer, legal, projects }
