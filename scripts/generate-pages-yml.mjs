// Generates the Pages CMS config in two languages from one source.
//   .pages.yml     -> Polish labels (the file Pages CMS actually reads; Marta edits in Polish)
//   .pages.en.yml  -> English labels (reference copy; swap in by renaming if needed)
// Run: node scripts/generate-pages-yml.mjs
// Keep in sync with src/content.config.ts (field names, block names, required flags).
import { writeFileSync } from 'node:fs'
import { stringify } from 'yaml'

const LANGS = { pl: 'Polski', de: 'Deutsch', en: 'English' }

const build = (i) => {
  // Labels are [en, pl] pairs; t() picks the active one.
  const t = (pair) => pair[i]
  const f = (name, label, type, extra = {}) => ({ name, label: t(label), type, ...extra })
  const req = { required: true }

  const translationFields = [
    f('translationLocked', ['Lock translation (CI will not overwrite)', 'Zablokuj tłumaczenie (automat go nie nadpisze)'], 'boolean', { default: false }),
    f('sourceHash', ['Source hash (set by CI, do not edit)', 'Hash źródła (ustawia automat, nie edytuj)'], 'string', { hidden: true }),
  ]
  const order = f('order', ['Sort order', 'Kolejność'], 'number')
  const photo = (extra = {}) => f('image', ['Photo', 'Zdjęcie'], 'image', { options: { media: 'photos' }, ...extra })
  const photoAlt = (label) => f('imageAlt', label ?? ['Alt text (required if a photo is set)', 'Tekst alternatywny (wymagany, gdy jest zdjęcie)'], 'string')
  const heading = (opt) => f('heading', ['Heading', 'Nagłówek'], 'string', opt ? {} : req)
  const ref = (name, label, collection, extra = {}) =>
    f(name, label, 'reference', { options: { collection, label: '{primary}', ...extra.options }, ...extra.top })

  // ---- page builder blocks (names must match _block variants in content.config.ts)
  const blocksField = () => ({
    name: 'blocks',
    label: t(['Page sections', 'Sekcje strony']),
    type: 'block',
    list: true,
    blocks: [
      { name: 'hero', label: t(['Hero (big banner)', 'Baner główny']), fields: [
        heading(), f('subheading', ['Subheading', 'Podtytuł'], 'text'), photo(), photoAlt(),
        f('ctaLabel', ['Button text', 'Tekst przycisku'], 'string'), f('ctaHref', ['Button link', 'Link przycisku'], 'string'),
      ] },
      { name: 'textImage', label: t(['Text + image', 'Tekst + zdjęcie']), fields: [
        heading(true), f('body', ['Text', 'Tekst'], 'rich-text', req), photo(), photoAlt(),
        f('imagePosition', ['Image position', 'Położenie zdjęcia'], 'select', { default: 'right', options: { values: [
          { value: 'left', label: t(['Left', 'Po lewej']) }, { value: 'right', label: t(['Right', 'Po prawej']) },
        ] } }),
      ] },
      { name: 'serviceCards', label: t(['Service cards', 'Karty usług']), fields: [
        heading(true),
        { name: 'cards', label: t(['Cards', 'Karty']), type: 'object', list: true, fields: [
          f('title', ['Title', 'Tytuł'], 'string', req), f('text', ['Text', 'Tekst'], 'text'), photo(), photoAlt(),
          f('linkLabel', ['Link text', 'Tekst linku'], 'string'), f('linkHref', ['Link address', 'Adres linku'], 'string'),
        ] },
      ] },
      { name: 'packages', label: t(['Packages / prices', 'Pakiety i ceny']), fields: [
        heading(true),
        ref('offers', ['Offers to show', 'Oferty do pokazania'], 'offer', { options: { multiple: true } }),
        f('showPrices', ['Show prices', 'Pokaż ceny'], 'boolean', { default: true }),
      ] },
      { name: 'gallery', label: t(['Gallery', 'Galeria']), fields: [
        heading(true),
        ref('category', ['Category (empty = all)', 'Kategoria (puste = wszystkie)'], 'categories'),
        f('limit', ['Max photos', 'Maks. liczba zdjęć'], 'number'),
        f('showFilters', ['Show category filters', 'Pokaż filtry kategorii'], 'boolean', { default: true }),
      ] },
      { name: 'faq', label: t(['FAQ', 'FAQ (pytania i odpowiedzi)']), fields: [
        heading(true),
        ref('items', ['Questions to show', 'Pytania do pokazania'], 'faq', { options: { multiple: true } }),
      ] },
      { name: 'testimonials', label: t(['Testimonials', 'Opinie klientów']), fields: [
        heading(true),
        ref('items', ['Testimonials to show', 'Opinie do pokazania'], 'testimonials', { options: { multiple: true } }),
      ] },
      { name: 'cta', label: t(['Call to action banner', 'Baner z przyciskiem']), fields: [
        heading(), f('text', ['Text', 'Tekst'], 'text'),
        f('buttonLabel', ['Button text', 'Tekst przycisku'], 'string', req), f('buttonHref', ['Button link', 'Link przycisku'], 'string', req),
        f('style', ['Style', 'Styl'], 'select', { default: 'primary', options: { values: [
          { value: 'primary', label: t(['Primary', 'Główny']) }, { value: 'secondary', label: t(['Secondary', 'Dodatkowy']) },
        ] } }),
      ] },
      { name: 'contactInfo', label: t(['Contact details', 'Dane kontaktowe']), fields: [
        heading(true), f('hours', ['Availability / hours', 'Dostępność / godziny'], 'string'),
        f('showForm', ['Show contact form', 'Pokaż formularz kontaktowy'], 'boolean', { default: true }),
      ] },
      { name: 'bookingWindow', label: t(['Booking window', 'Okno zapisów']), fields: [
        heading(), f('text', ['Text', 'Tekst'], 'text'),
        f('opensAt', ['Opens', 'Początek zapisów'], 'date'), f('closesAt', ['Closes', 'Koniec zapisów'], 'date'),
        f('buttonLabel', ['Button text', 'Tekst przycisku'], 'string'), f('buttonHref', ['Button link', 'Link przycisku'], 'string'),
      ] },
    ],
  })

  // ---- collection field sets
  const fieldSets = {
    categories: () => [
      f('name', ['Category name', 'Nazwa kategorii'], 'string', req), f('description', ['Description', 'Opis'], 'text'),
      photo(), photoAlt(), order, ...translationFields,
    ],
    faq: () => [
      f('question', ['Question', 'Pytanie'], 'string', req), f('body', ['Answer', 'Odpowiedź'], 'rich-text', req), order, ...translationFields,
    ],
    testimonials: () => [
      f('author', ['Author', 'Autor'], 'string', req), f('context', ['Context (e.g. "Bride 2026")', 'Kontekst (np. „Panna młoda 2026”)'], 'string'),
      f('quote', ['Quote', 'Opinia'], 'text', req), order, ...translationFields,
    ],
    portfolio: () => [
      f('title', ['Title', 'Tytuł'], 'string', req),
      ref('category', ['Category', 'Kategoria'], 'categories', { top: { required: true } }),
      photo(req),
      f('alt', ['Alt text (describe the photo for screen readers)', 'Tekst alternatywny (opisz zdjęcie dla czytników ekranu)'], 'string', req),
      f('date', ['Date', 'Data'], 'date'), order, ...translationFields,
    ],
    offer: () => [
      f('title', ['Title', 'Tytuł'], 'string', req),
      f('pillar', ['Pillar', 'Filar oferty'], 'select', { ...req, options: { values: [
        { value: 'wedding', label: 'Makijaż ślubny' },
        { value: 'lessons', label: 'Lekcja makijażu / Cera dojrzała / Voucher' },
        { value: 'training', label: 'Szkolenie dla makijażystek / Szkoły' },
        { value: 'sfx', label: 'Charakteryzacja SFX' },
      ] } }),
      f('summary', ['Summary', 'Krótki opis'], 'text', req), photo(), photoAlt(),
      f('voucherAvailable', ['Voucher available', 'Dostępny voucher'], 'boolean', { default: false }),
      { name: 'packages', label: t(['Packages', 'Pakiety']), type: 'object', list: true, fields: [
        f('name', ['Name', 'Nazwa'], 'string', req), f('price', ['Price', 'Cena'], 'number'),
        f('currency', ['Currency', 'Waluta'], 'string', { default: 'PLN' }), f('duration', ['Duration', 'Czas trwania'], 'string'),
        f('description', ['Description', 'Opis'], 'text'),
      ] },
      order, f('body', ['Details', 'Szczegóły'], 'rich-text'), ...translationFields,
    ],
    pages: () => [
      f('title', ['Title', 'Tytuł'], 'string', req),
      f('description', ['Meta description (max ~160 chars)', 'Opis meta (maks. ok. 160 znaków)'], 'text', req),
      photo({ name: 'heroImage', label: t(['Hero image', 'Zdjęcie główne']) }),
      { ...photoAlt(['Hero alt text', 'Tekst alternatywny zdjęcia głównego']), name: 'heroImageAlt' },
      blocksField(),
      f('body', ['Content', 'Treść'], 'rich-text'), ...translationFields,
    ],
    legal: () => [
      f('title', ['Title', 'Tytuł'], 'string', req), f('description', ['Description', 'Opis'], 'string', req),
      f('updated', ['Last updated', 'Ostatnia aktualizacja'], 'date', req), f('body', ['Content', 'Treść'], 'rich-text'),
    ],
  }
  // Primary label per collection (used for list view and {primary} in references).
  const primary = { categories: 'name', faq: 'question', testimonials: 'author' }
  const labels = {
    categories: ['Categories', 'Kategorie'], faq: ['FAQ', 'FAQ'], testimonials: ['Testimonials', 'Opinie'],
    portfolio: ['Portfolio', 'Portfolio'], offer: ['Offer', 'Oferta'], pages: ['Pages', 'Podstrony'], legal: ['Legal', 'Dokumenty prawne'],
  }

  // One sidebar entry per type; Pages CMS adds the PL/DE/EN switcher.
  // Layout: src/content/<type>/<lang>/<file>.md  (folder scheme, locale folder right after the collection path)
  const i18nFolders = { scheme: 'files', path: { type: 'folder', position: 'collection' } }
  const collections = ['portfolio', 'categories', 'offer', 'pages', 'faq', 'testimonials', 'legal'].map((key) => ({
    name: key,
    label: t(labels[key]),
    type: 'collection',
    path: `src/content/${key}`,
    format: 'yaml-frontmatter',
    filename: '{primary}.md',
    view: { primary: primary[key] ?? 'title' },
    i18n: i18nFolders,
    fields: fieldSets[key](),
  }))

  // ---- singletons
  const settings = {
    name: 'settings', label: t(['Company settings', 'Ustawienia firmy']), type: 'file',
    path: 'src/content/settings/global.json', format: 'json',
    fields: [
      f('businessName', ['Business name', 'Nazwa firmy'], 'string', req), f('legalName', ['Legal name', 'Pełna nazwa prawna'], 'string'),
      f('nip', ['NIP', 'NIP'], 'string'), f('email', ['Email', 'E-mail'], 'string', req), f('phone', ['Phone', 'Telefon'], 'string'),
      { name: 'address', label: t(['Address', 'Adres']), type: 'object', fields: [
        f('street', ['Street', 'Ulica'], 'string', req), f('postalCode', ['Postal code', 'Kod pocztowy'], 'string', req),
        f('city', ['City', 'Miasto'], 'string', { default: 'Szczecin' }), f('country', ['Country', 'Kraj'], 'string', { default: 'PL' }),
      ] },
      f('areaServed', ['Areas served', 'Obsługiwane miejscowości'], 'string', { list: true }),
      { name: 'social', label: t(['Social media', 'Media społecznościowe']), type: 'object', fields: [
        f('instagram', ['Instagram', 'Instagram'], 'string'), f('facebook', ['Facebook', 'Facebook'], 'string'), f('tiktok', ['TikTok', 'TikTok'], 'string'),
      ] },
    ],
  }
  const siteFile = {
    name: 'site', label: t(['Menu, banner, footer', 'Menu, pasek informacyjny, stopka']), type: 'file',
    path: 'src/content/site/site.json', format: 'json',
    i18n: { scheme: 'files', path: { type: 'folder', position: 'parent' } },
    fields: [
      { name: 'navigation', label: t(['Menu', 'Menu']), type: 'object', list: true, fields: [
        f('label', ['Label', 'Nazwa'], 'string', req), f('href', ['Link', 'Adres'], 'string', req),
      ] },
      { name: 'announcement', label: t(['Announcement bar', 'Pasek informacyjny']), type: 'object', fields: [
        f('enabled', ['Show', 'Pokaż'], 'boolean', { default: false }), f('text', ['Text', 'Tekst'], 'string'), f('href', ['Link', 'Adres'], 'string'),
      ] },
      f('footerText', ['Footer text', 'Tekst w stopce'], 'text'),
      f('defaultDescription', ['Default SEO description', 'Domyślny opis SEO'], 'text'),
      ...translationFields,
    ],
  }

  const doc = {
    i18n: { default: 'pl', locales: Object.entries(LANGS).map(([code, label]) => ({ code, label })) },
    media: [{
      name: 'photos', label: t(['Photos', 'Zdjęcia']), input: 'src/assets/portfolio',
      output: '../../../assets/portfolio', extensions: ['jpg', 'jpeg', 'png', 'webp'],
    }],
    content: [settings, siteFile, ...collections],
  }
  const header = `# Pages CMS configuration (https://pagescms.org). GENERATED by scripts/generate-pages-yml.mjs, edit the script, not this file.
# Photos go to src/assets (not public/) so Astro optimizes them. The stored path is relative to
# src/content/<collection>/<lang>/, which is what image() in src/content.config.ts expects.
# i18n: the language switcher replaces per-language collections (one sidebar entry per content type).
# Reference fields store the entry path; src/utils/refs.ts reduces it to a slug.
`
  return header + stringify(doc, { lineWidth: 0 })
}

writeFileSync('.pages.en.yml', build(0))
writeFileSync('.pages.yml', build(1))
