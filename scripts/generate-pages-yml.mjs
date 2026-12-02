// Generates .pages.yml so the three language copies of each collection stay identical.
// Run: node scripts/generate-pages-yml.mjs
import { writeFileSync } from 'node:fs'

const langs = { pl: 'Polski', de: 'Deutsch', en: 'English' }
const ind = (s, n) => s.split('\n').map((l) => (l ? ' '.repeat(n) + l : l)).join('\n')

const translationFields = `- { name: translationLocked, label: "Lock translation (CI will not overwrite)", type: boolean, default: false }
- { name: sourceHash, label: "Source hash (set by CI, do not edit)", type: string }`

const collection = (name, label, path, fields, extra = '') => `- name: ${name}
  label: ${label}
  type: collection
  path: ${path}
  format: yaml-frontmatter
  filename: "{primary}.md"
  view:
    primary: title
${extra}  fields:
${ind(fields, 4)}`

const portfolioFields = () => `- { name: title, label: Title, type: string, required: true }
- name: category
  label: Category
  type: select
  required: true
  options:
    values:
      - { value: makeup, label: Makijaże }
      - { value: commercial, label: Projekty komercyjne }
      - { value: sfx, label: Charakteryzacja SFX }
- { name: image, label: Photo, type: image, required: true, options: { media: photos } }
- { name: alt, label: "Alt text (describe the photo for screen readers)", type: string, required: true }
- { name: date, label: Date, type: date }
- { name: order, label: "Sort order", type: number }
${translationFields}`

const offerFields = `- { name: title, label: Title, type: string, required: true }
- name: pillar
  label: Pillar
  type: select
  required: true
  options:
    values:
      - { value: wedding, label: "Makijaż ślubny" }
      - { value: lessons, label: "Lekcja makijażu / Cera dojrzała / Voucher" }
      - { value: training, label: "Szkolenie dla makijażystek / Szkoły" }
      - { value: sfx, label: "Charakteryzacja SFX" }
- { name: summary, label: Summary, type: text, required: true }
- { name: image, label: Photo, type: image, options: { media: photos } }
- { name: imageAlt, label: "Alt text (required if a photo is set)", type: string }
- { name: voucherAvailable, label: "Voucher available", type: boolean, default: false }
- name: packages
  label: Packages
  type: object
  list: true
  fields:
    - { name: name, label: Name, type: string, required: true }
    - { name: price, label: Price, type: number }
    - { name: currency, label: Currency, type: string, default: PLN }
    - { name: duration, label: Duration, type: string }
    - { name: description, label: Description, type: text }
- { name: order, label: "Sort order", type: number }
- { name: body, label: Details, type: rich-text }
${translationFields}`

const pageFields = `- { name: title, label: Title, type: string, required: true }
- { name: description, label: "Meta description (max ~160 chars)", type: text, required: true }
- { name: heroImage, label: "Hero image", type: image, options: { media: photos } }
- { name: heroImageAlt, label: "Hero alt text", type: string }
- { name: body, label: Content, type: rich-text }
${translationFields}`

const legalFields = `- { name: title, label: Title, type: string, required: true }
- { name: description, label: Description, type: string, required: true }
- { name: updated, label: "Last updated", type: date, required: true }
- { name: body, label: Content, type: rich-text }`

const settings = `- name: settings
  label: "Company settings"
  type: file
  path: src/content/settings/global.json
  format: json
  fields:
    - { name: businessName, label: "Business name", type: string, required: true }
    - { name: legalName, label: "Legal name", type: string }
    - { name: nip, label: NIP, type: string }
    - { name: email, label: Email, type: string, required: true }
    - { name: phone, label: Phone, type: string }
    - name: address
      label: Address
      type: object
      fields:
        - { name: street, label: Street, type: string, required: true }
        - { name: postalCode, label: "Postal code", type: string, required: true }
        - { name: city, label: City, type: string, default: Szczecin }
        - { name: country, label: Country, type: string, default: PL }
    - { name: areaServed, label: "Areas served", type: string, list: true }
    - name: social
      label: "Social media"
      type: object
      fields:
        - { name: instagram, label: Instagram, type: string }
        - { name: facebook, label: Facebook, type: string }
        - { name: tiktok, label: TikTok, type: string }`

const groups = []
for (const [t, label, fields, base] of [
  ['portfolio', 'Portfolio', portfolioFields, 'portfolio'],
  ['offer', 'Offer', () => offerFields, 'offer'],
  ['pages', 'Pages', () => pageFields, 'pages'],
  ['legal', 'Legal', () => legalFields, 'legal'],
]) {
  for (const [l, ln] of Object.entries(langs)) {
    groups.push(collection(`${t}_${l}`, `${label} (${ln})`, `src/content/${base}/${l}`, fields(l)))
  }
}

const out = `# Pages CMS configuration (https://pagescms.org). GENERATED by scripts/generate-pages-yml.mjs, edit the script, not this file.
# Photos go to src/assets (not public/) so Astro optimizes them. The stored path is relative to
# src/content/<collection>/<lang>/, which is what image() in src/content.config.ts expects.
media:
  - name: photos
    label: Photos
    input: src/assets/portfolio
    output: ../../../assets/portfolio
    extensions: [jpg, jpeg, png, webp]

content:
${ind(settings, 2)}
${groups.map((g) => ind(g, 2)).join('\n')}
`
writeFileSync('.pages.yml', out)
