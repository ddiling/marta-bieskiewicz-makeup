// Generates the Pages CMS config in two languages from one source.
//   .pages.yml     -> Polish labels (the file Pages CMS actually reads; Marta edits in Polish)
//   .pages.en.yml  -> English labels (reference copy; swap in by renaming if needed)
// Run: node scripts/generate-pages-yml.mjs
import { writeFileSync } from 'node:fs'

const langs = { pl: 'Polski', de: 'Deutsch', en: 'English' }
const ind = (s, n) => s.split('\n').map((l) => (l ? ' '.repeat(n) + l : l)).join('\n')

// Each label is [en, pl]. q() quotes it for YAML.
const build = (i) => {
  const q = (pair) => JSON.stringify(pair[i])
  const f = (name, label, type, rest = '') => `- { name: ${name}, label: ${q(label)}, type: ${type}${rest} }`

  const translationFields = [
    f('translationLocked', ['Lock translation (CI will not overwrite)', 'Zablokuj tłumaczenie (automat go nie nadpisze)'], 'boolean', ', default: false'),
    f('sourceHash', ['Source hash (set by CI, do not edit)', 'Hash źródła (ustawia automat, nie edytuj)'], 'string'),
  ].join('\n')

  const photo = f('image', ['Photo', 'Zdjęcie'], 'image', ', options: { media: photos }')

  const portfolioFields = `${f('title', ['Title', 'Tytuł'], 'string', ', required: true')}
- name: category
  label: ${q(['Category', 'Kategoria'])}
  type: select
  required: true
  options:
    values:
      - { value: makeup, label: "Makijaże" }
      - { value: commercial, label: "Projekty komercyjne" }
      - { value: sfx, label: "Charakteryzacja SFX" }
${photo.replace('type: image,', 'type: image, required: true,')}
${f('alt', ['Alt text (describe the photo for screen readers)', 'Tekst alternatywny (opisz zdjęcie dla czytników ekranu)'], 'string', ', required: true')}
${f('date', ['Date', 'Data'], 'date')}
${f('order', ['Sort order', 'Kolejność'], 'number')}
${translationFields}`

  const offerFields = `${f('title', ['Title', 'Tytuł'], 'string', ', required: true')}
- name: pillar
  label: ${q(['Pillar', 'Filar oferty'])}
  type: select
  required: true
  options:
    values:
      - { value: wedding, label: "Makijaż ślubny" }
      - { value: lessons, label: "Lekcja makijażu / Cera dojrzała / Voucher" }
      - { value: training, label: "Szkolenie dla makijażystek / Szkoły" }
      - { value: sfx, label: "Charakteryzacja SFX" }
${f('summary', ['Summary', 'Krótki opis'], 'text', ', required: true')}
${photo}
${f('imageAlt', ['Alt text (required if a photo is set)', 'Tekst alternatywny (wymagany, gdy jest zdjęcie)'], 'string')}
${f('voucherAvailable', ['Voucher available', 'Dostępny voucher'], 'boolean', ', default: false')}
- name: packages
  label: ${q(['Packages', 'Pakiety'])}
  type: object
  list: true
  fields:
    ${f('name', ['Name', 'Nazwa'], 'string', ', required: true')}
    ${f('price', ['Price', 'Cena'], 'number')}
    ${f('currency', ['Currency', 'Waluta'], 'string', ', default: PLN')}
    ${f('duration', ['Duration', 'Czas trwania'], 'string')}
    ${f('description', ['Description', 'Opis'], 'text')}
${f('order', ['Sort order', 'Kolejność'], 'number')}
${f('body', ['Details', 'Szczegóły'], 'rich-text')}
${translationFields}`

  const pageFields = `${f('title', ['Title', 'Tytuł'], 'string', ', required: true')}
${f('description', ['Meta description (max ~160 chars)', 'Opis meta (maks. ok. 160 znaków)'], 'text', ', required: true')}
${f('heroImage', ['Hero image', 'Zdjęcie główne'], 'image', ', options: { media: photos }')}
${f('heroImageAlt', ['Hero alt text', 'Tekst alternatywny zdjęcia głównego'], 'string')}
${f('body', ['Content', 'Treść'], 'rich-text')}
${translationFields}`

  const legalFields = `${f('title', ['Title', 'Tytuł'], 'string', ', required: true')}
${f('description', ['Description', 'Opis'], 'string', ', required: true')}
${f('updated', ['Last updated', 'Ostatnia aktualizacja'], 'date', ', required: true')}
${f('body', ['Content', 'Treść'], 'rich-text')}`

  const settings = `- name: settings
  label: ${q(['Company settings', 'Ustawienia firmy'])}
  type: file
  path: src/content/settings/global.json
  format: json
  fields:
    ${f('businessName', ['Business name', 'Nazwa firmy'], 'string', ', required: true')}
    ${f('legalName', ['Legal name', 'Pełna nazwa prawna'], 'string')}
    ${f('nip', ['NIP', 'NIP'], 'string')}
    ${f('email', ['Email', 'E-mail'], 'string', ', required: true')}
    ${f('phone', ['Phone', 'Telefon'], 'string')}
    - name: address
      label: ${q(['Address', 'Adres'])}
      type: object
      fields:
        ${f('street', ['Street', 'Ulica'], 'string', ', required: true')}
        ${f('postalCode', ['Postal code', 'Kod pocztowy'], 'string', ', required: true')}
        ${f('city', ['City', 'Miasto'], 'string', ', default: Szczecin')}
        ${f('country', ['Country', 'Kraj'], 'string', ', default: PL')}
    ${f('areaServed', ['Areas served', 'Obsługiwane miejscowości'], 'string', ', list: true')}
    - name: social
      label: ${q(['Social media', 'Media społecznościowe'])}
      type: object
      fields:
        ${f('instagram', ['Instagram', 'Instagram'], 'string')}
        ${f('facebook', ['Facebook', 'Facebook'], 'string')}
        ${f('tiktok', ['TikTok', 'TikTok'], 'string')}`

  const collection = (name, label, path, fields) => `- name: ${name}
  label: ${JSON.stringify(label)}
  type: collection
  path: ${path}
  format: yaml-frontmatter
  filename: "{primary}.md"
  view:
    primary: title
  fields:
${ind(fields, 4)}`

  const groups = []
  for (const [t, label, fields] of [
    ['portfolio', ['Portfolio', 'Portfolio'], portfolioFields],
    ['offer', ['Offer', 'Oferta'], offerFields],
    ['pages', ['Pages', 'Podstrony'], pageFields],
    ['legal', ['Legal', 'Dokumenty prawne'], legalFields],
  ]) {
    for (const [l, ln] of Object.entries(langs)) {
      groups.push(collection(`${t}_${l}`, `${label[i]} (${ln})`, `src/content/${t}/${l}`, fields))
    }
  }

  return `# Pages CMS configuration (https://pagescms.org). GENERATED by scripts/generate-pages-yml.mjs, edit the script, not this file.
# Photos go to src/assets (not public/) so Astro optimizes them. The stored path is relative to
# src/content/<collection>/<lang>/, which is what image() in src/content.config.ts expects.
media:
  - name: photos
    label: ${q(['Photos', 'Zdjęcia'])}
    input: src/assets/portfolio
    output: ../../../assets/portfolio
    extensions: [jpg, jpeg, png, webp]

content:
${ind(settings, 2)}
${groups.map((g) => ind(g, 2)).join('\n')}
`
}

writeFileSync('.pages.en.yml', build(0))
writeFileSync('.pages.yml', build(1))
