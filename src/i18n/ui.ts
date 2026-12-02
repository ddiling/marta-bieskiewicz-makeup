export const LOCALES = ['pl', 'de', 'en'] as const
export type Lang = (typeof LOCALES)[number]
export const DEFAULT_LANG: Lang = 'pl'

/** BCP-47 tags for Intl formatting and <html lang>. */
export const INTL_LOCALE: Record<Lang, string> = { pl: 'pl-PL', de: 'de-DE', en: 'en-US' }

export const ui = {
  pl: {
    all: 'Wszystkie',
    filterByCategory: 'Filtruj według kategorii',
    gallery: 'Galeria zdjęć',
    closeLightbox: 'Zamknij podgląd',
    previousPhoto: 'Poprzednie zdjęcie',
    nextPhoto: 'Następne zdjęcie',
    photoCounter: 'Zdjęcie {n} z {total}',
    bookingOpens: 'Zapisy ruszają {date}',
    bookingClosed: 'Zapisy zostały zakończone',
    voucherAvailable: 'Dostępny voucher',
    duration: 'Czas trwania',
    price: 'Cena',
    onRequest: 'Cena ustalana indywidualnie',
    email: 'E-mail',
    phone: 'Telefon',
    address: 'Adres',
    hours: 'Dostępność',
    areaServed: 'Obsługuję',
  },
  de: {
    all: 'Alle',
    filterByCategory: 'Nach Kategorie filtern',
    gallery: 'Fotogalerie',
    closeLightbox: 'Vorschau schließen',
    previousPhoto: 'Vorheriges Foto',
    nextPhoto: 'Nächstes Foto',
    photoCounter: 'Foto {n} von {total}',
    bookingOpens: 'Anmeldung ab {date}',
    bookingClosed: 'Die Anmeldung ist beendet',
    voucherAvailable: 'Gutschein erhältlich',
    duration: 'Dauer',
    price: 'Preis',
    onRequest: 'Preis nach Vereinbarung',
    email: 'E-Mail',
    phone: 'Telefon',
    address: 'Adresse',
    hours: 'Erreichbarkeit',
    areaServed: 'Einsatzgebiet',
  },
  en: {
    all: 'All',
    filterByCategory: 'Filter by category',
    gallery: 'Photo gallery',
    closeLightbox: 'Close preview',
    previousPhoto: 'Previous photo',
    nextPhoto: 'Next photo',
    photoCounter: 'Photo {n} of {total}',
    bookingOpens: 'Booking opens {date}',
    bookingClosed: 'Booking is closed',
    voucherAvailable: 'Gift vouchers available',
    duration: 'Duration',
    price: 'Price',
    onRequest: 'Price on request',
    email: 'Email',
    phone: 'Phone',
    address: 'Address',
    hours: 'Availability',
    areaServed: 'Areas served',
  },
} as const satisfies Record<Lang, Record<string, string>>

export const isLang = (value: string | undefined): value is Lang =>
  !!value && (LOCALES as readonly string[]).includes(value)

export const useUi = (lang: Lang) => ui[lang]
