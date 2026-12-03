// Demo content for testing the page builder blocks.
//   node scripts/demo-content.mjs seed    -> creates demo-* entries + a demo home page + an about page
//   node scripts/demo-content.mjs clean   -> removes everything the seed created
// Photos are the starter's placeholder images. Demo files are marked so `clean` never touches real content.
import { mkdirSync, writeFileSync, readdirSync, readFileSync, rmSync, existsSync } from 'node:fs'

const MARK = '<!-- demo-content -->'
const IMG = (n) => `../../../assets/images/projects/project-image-${n}.png`
const cat = (l, c) => `src/content/categories/${l}/${c}.md`
const write = (path, text) => { mkdirSync(path.replace(/\/[^/]+$/, ''), { recursive: true }); writeFileSync(path, text) }

const T = {
  pl: {
    portfolio: [['Makijaż ślubny, naturalny', 'makeup', 1], ['Makijaż wieczorowy', 'makeup', 2], ['Sesja reklamowa', 'commercial', 3], ['Kampania modowa', 'commercial', 4], ['Rana cięta, efekt SFX', 'sfx', 5], ['Postać teatralna', 'sfx', 6]],
    alt: (t) => `Zdjęcie przykładowe: ${t}`,
    offers: [
      { id: 'slubny', title: 'Makijaż ślubny', pillar: 'wedding', summary: 'Próbny makijaż i makijaż w dniu ślubu, z trwałością na cały dzień.', voucher: false, pk: [['Próba + makijaż ślubny', 900, '3 godz.'], ['Makijaż dla świadkowej', 250, '1 godz.']] },
      { id: 'lekcje', title: 'Lekcje makijażu', pillar: 'lessons', summary: 'Indywidualne lekcje makijażu dziennego i wieczorowego, także dla cery dojrzałej.', voucher: true, pk: [['Lekcja makijażu dziennego', 590, '2 godz.'], ['Lekcja dzienny + wieczorowy', 690, '3 godz.'], ['Nauka makijażu dla nastolatki', 450, '1,5 godz.']] },
      { id: 'szkolenia', title: 'Szkolenia dla makijażystek', pillar: 'training', summary: 'Kursy i warsztaty dla makijażystek oraz szkół wizażu.', voucher: false, pk: [['Kurs indywidualny'], ['Warsztat grupowy w szkole']] },
    ],
    faq: [['Jak długo trwa makijaż ślubny?', 'Zwykle **około 1,5 godziny**. Do tego dochodzi makijaż próbny.'], ['Czy dojeżdżasz do klienta?', 'Tak, w Szczecinie i okolicach. Koszt dojazdu ustalamy indywidualnie.'], ['Czy mogę kupić voucher?', 'Tak, vouchery na lekcje makijażu są dostępne.']],
    testimonials: [['Anna K.', 'Panna młoda, 2026', 'Makijaż wytrzymał całe wesele i wyglądał naturalnie na zdjęciach.'], ['Ewa M.', 'Lekcja makijażu', 'Wreszcie wiem, jak dobrać kolory do swojej cery.'], ['Teatr Przykładowy', 'Charakteryzacja', 'Profesjonalna współpraca przy całym spektaklu.']],
    page: { title: 'Strona główna (dane testowe)', description: 'Przykładowa strona główna do testowania bloków.', h: 'Makijaż, który podkreśla Twoją naturalność', sub: 'Makijaż ślubny, lekcje i charakteryzacja w Szczecinie i okolicach.', cta: 'Umów się', about: 'O mnie', aboutText: 'Jestem **makijażystką** z kilkuletnim doświadczeniem. Pracuję przy sesjach, w teatrze i dla klientów indywidualnych.', services: 'Usługi', more: 'Zobacz więcej', pack: 'Pakiety i ceny', gal: 'Realizacje', sfx: 'Charakteryzacja SFX', faqH: 'Najczęstsze pytania', opn: 'Opinie klientów', contact: 'Kontakt', hours: 'Pon–czw, 9:00–17:00', book: 'Zapisy na lekcje', bookT: 'Ilość miejsc ograniczona.', bookB: 'Zapisz się', ctaH: 'Porozmawiajmy o Twoim makijażu', ctaT: 'Napisz do mnie, odpowiem w ciągu doby.', ctaB: 'Napisz wiadomość', body: 'Treść strony pod blokami (z pola „Treść”).' },
    aboutPage: { slug: 'o-mnie', title: 'O mnie (dane testowe)', h: 'O mnie' },
  },
  de: {
    portfolio: [['Natürliches Brautmake-up', 'makeup', 1], ['Abend-Make-up', 'makeup', 2], ['Werbeshooting', 'commercial', 3], ['Modekampagne', 'commercial', 4], ['Schnittwunde, SFX', 'sfx', 5], ['Theaterfigur', 'sfx', 6]],
    alt: (t) => `Beispielfoto: ${t}`,
    offers: [
      { id: 'slubny', title: 'Braut-Make-up', pillar: 'wedding', summary: 'Probe-Make-up und Make-up am Hochzeitstag, das den ganzen Tag hält.', voucher: false, pk: [['Probe + Braut-Make-up', 900, '3 Std.'], ['Make-up für die Trauzeugin', 250, '1 Std.']] },
      { id: 'lekcje', title: 'Make-up-Unterricht', pillar: 'lessons', summary: 'Einzelunterricht für Tages- und Abend-Make-up, auch für reife Haut.', voucher: true, pk: [['Tages-Make-up-Lektion', 590, '2 Std.'], ['Tages- + Abend-Make-up', 690, '3 Std.'], ['Make-up für Teenager', 450, '1,5 Std.']] },
      { id: 'szkolenia', title: 'Schulungen für Visagisten', pillar: 'training', summary: 'Kurse und Workshops für Visagisten und Make-up-Schulen.', voucher: false, pk: [['Einzelkurs'], ['Gruppenworkshop in der Schule']] },
    ],
    faq: [['Wie lange dauert das Braut-Make-up?', 'In der Regel **etwa 1,5 Stunden**, plus das Probe-Make-up.'], ['Kommen Sie zum Kunden?', 'Ja, in Stettin und Umgebung. Die Anfahrt wird individuell vereinbart.'], ['Kann ich einen Gutschein kaufen?', 'Ja, Gutscheine für Make-up-Unterricht sind erhältlich.']],
    testimonials: [['Anna K.', 'Braut, 2026', 'Das Make-up hielt die ganze Hochzeit und sah auf den Fotos natürlich aus.'], ['Ewa M.', 'Make-up-Unterricht', 'Endlich weiß ich, welche Farben zu meinem Teint passen.'], ['Beispieltheater', 'Maskenbild', 'Professionelle Zusammenarbeit für das ganze Stück.']],
    page: { title: 'Startseite (Testdaten)', description: 'Beispielhafte Startseite zum Testen der Blöcke.', h: 'Make-up, das Ihre Natürlichkeit betont', sub: 'Braut-Make-up, Unterricht und Maskenbild in Stettin und Umgebung.', cta: 'Termin vereinbaren', about: 'Über mich', aboutText: 'Ich bin **Visagistin** mit mehrjähriger Erfahrung. Ich arbeite bei Shootings, am Theater und für Privatkunden.', services: 'Leistungen', more: 'Mehr erfahren', pack: 'Pakete und Preise', gal: 'Arbeiten', sfx: 'SFX-Maskenbild', faqH: 'Häufige Fragen', opn: 'Kundenstimmen', contact: 'Kontakt', hours: 'Mo–Do, 9:00–17:00', book: 'Anmeldung zum Unterricht', bookT: 'Begrenzte Plätze.', bookB: 'Jetzt anmelden', ctaH: 'Sprechen wir über Ihr Make-up', ctaT: 'Schreiben Sie mir, ich antworte innerhalb eines Tages.', ctaB: 'Nachricht schreiben', body: 'Seiteninhalt unter den Blöcken (aus dem Feld „Inhalt“).' },
    aboutPage: { slug: 'ueber-mich', title: 'Über mich (Testdaten)', h: 'Über mich' },
  },
  en: {
    portfolio: [['Natural bridal makeup', 'makeup', 1], ['Evening makeup', 'makeup', 2], ['Advertising shoot', 'commercial', 3], ['Fashion campaign', 'commercial', 4], ['Cut wound, SFX', 'sfx', 5], ['Theatre character', 'sfx', 6]],
    alt: (t) => `Sample photo: ${t}`,
    offers: [
      { id: 'slubny', title: 'Bridal makeup', pillar: 'wedding', summary: 'A trial and wedding-day makeup that lasts all day.', voucher: false, pk: [['Trial + bridal makeup', 900, '3 hrs'], ['Bridesmaid makeup', 250, '1 hr']] },
      { id: 'lekcje', title: 'Makeup lessons', pillar: 'lessons', summary: 'One-to-one lessons for day and evening makeup, including mature skin.', voucher: true, pk: [['Day makeup lesson', 590, '2 hrs'], ['Day + evening lesson', 690, '3 hrs'], ['Makeup for teenagers', 450, '1.5 hrs']] },
      { id: 'szkolenia', title: 'Training for makeup artists', pillar: 'training', summary: 'Courses and workshops for makeup artists and makeup schools.', voucher: false, pk: [['One-to-one course'], ['Group workshop at a school']] },
    ],
    faq: [['How long does bridal makeup take?', 'Usually **about 1.5 hours**, plus the trial.'], ['Do you travel to clients?', 'Yes, in Szczecin and the surrounding area. Travel costs are agreed individually.'], ['Can I buy a gift voucher?', 'Yes, vouchers for makeup lessons are available.']],
    testimonials: [['Anna K.', 'Bride, 2026', 'The makeup lasted the whole wedding and looked natural in photos.'], ['Ewa M.', 'Makeup lesson', 'I finally know which colours suit my skin.'], ['Example Theatre', 'Special effects', 'Professional collaboration on the whole production.']],
    page: { title: 'Home (demo data)', description: 'Sample home page for testing the blocks.', h: 'Makeup that enhances your natural look', sub: 'Bridal makeup, lessons and special effects in Szczecin and the surrounding area.', cta: 'Book now', about: 'About me', aboutText: 'I am a **makeup artist** with several years of experience, working on shoots, in theatre and with private clients.', services: 'Services', more: 'Read more', pack: 'Packages and prices', gal: 'Portfolio', sfx: 'SFX makeup', faqH: 'Frequently asked questions', opn: 'Client testimonials', contact: 'Contact', hours: 'Mon–Thu, 9:00–17:00', book: 'Lesson booking', bookT: 'Places are limited.', bookB: 'Sign up', ctaH: "Let's talk about your makeup", ctaT: 'Write to me and I will reply within a day.', ctaB: 'Send a message', body: 'Page content below the blocks (from the "Content" field).' },
    aboutPage: { slug: 'about', title: 'About (demo data)', h: 'About me' },
  },
}

const q = (s) => JSON.stringify(s)

const seed = () => {
  for (const [l, d] of Object.entries(T)) {
    d.portfolio.forEach(([title, c, n]) =>
      write(`src/content/portfolio/${l}/demo-${n}.md`, `---\ntitle: ${q(title)}\ncategory: ${cat(l, c)}\nimage: ${IMG(n)}\nalt: ${q(d.alt(title))}\norder: ${n}\n---\n${MARK}\n`))
    d.offers.forEach((o, i) =>
      write(`src/content/offer/${l}/demo-${o.id}.md`, `---\ntitle: ${q(o.title)}\npillar: ${o.pillar}\nsummary: ${q(o.summary)}\nvoucherAvailable: ${o.voucher}\norder: ${i + 1}\npackages:\n${o.pk.map(([name, price, dur]) => `  - name: ${q(name)}${price ? `\n    price: ${price}` : ''}${dur ? `\n    duration: ${q(dur)}` : ''}`).join('\n')}\n---\n${MARK}\n`))
    d.faq.forEach(([question, answer], i) =>
      write(`src/content/faq/${l}/demo-${i + 1}.md`, `---\nquestion: ${q(question)}\norder: ${i + 1}\n---\n\n${answer}\n\n${MARK}\n`))
    d.testimonials.forEach(([author, context, quote], i) =>
      write(`src/content/testimonials/${l}/demo-${i + 1}.md`, `---\nauthor: ${q(author)}\ncontext: ${q(context)}\nquote: ${q(quote)}\norder: ${i + 1}\n---\n${MARK}\n`))

    const p = d.page
    const offers = d.offers.map((o) => `src/content/offer/${l}/demo-${o.id}.md`)
    write(`src/content/pages/${l}/home.md`, `---
title: ${q(p.title)}
description: ${q(p.description)}
blocks:
  - _block: hero
    heading: ${q(p.h)}
    subheading: ${q(p.sub)}
    image: ${IMG(1)}
    imageAlt: ${q(d.alt(p.h))}
    ctaLabel: ${q(p.cta)}
    ctaHref: /contact
  - _block: textImage
    heading: ${q(p.about)}
    body: ${q(p.aboutText)}
    image: ${IMG(2)}
    imageAlt: ""
    imagePosition: left
  - _block: serviceCards
    heading: ${q(p.services)}
    cards:
${d.offers.map((o) => `      - title: ${q(o.title)}\n        text: ${q(o.summary)}\n        linkLabel: ${q(p.more)}\n        linkHref: "#packages"`).join('\n')}
  - _block: packages
    heading: ${q(p.pack)}
    offers: [${offers.join(', ')}]
  - _block: gallery
    heading: ${q(p.gal)}
    showFilters: true
  - _block: gallery
    heading: ${q(p.sfx)}
    category: ${cat(l, 'sfx')}
  - _block: faq
    heading: ${q(p.faqH)}
    items: [${[1, 2, 3].map((n) => `src/content/faq/${l}/demo-${n}.md`).join(', ')}]
  - _block: testimonials
    heading: ${q(p.opn)}
    items: [${[1, 2, 3].map((n) => `src/content/testimonials/${l}/demo-${n}.md`).join(', ')}]
  - _block: bookingWindow
    heading: ${q(p.book)}
    text: ${q(p.bookT)}
    opensAt: 2020-01-01
    closesAt: 2099-12-31
    buttonLabel: ${q(p.bookB)}
    buttonHref: /contact
  - _block: contactInfo
    heading: ${q(p.contact)}
    hours: ${q(p.hours)}
  - _block: cta
    heading: ${q(p.ctaH)}
    text: ${q(p.ctaT)}
    buttonLabel: ${q(p.ctaB)}
    buttonHref: /contact
---

${p.body}

${MARK}
`)
    const a = d.aboutPage
    write(`src/content/pages/${l}/${a.slug}.md`, `---\ntitle: ${q(a.title)}\ndescription: ${q(p.description)}\nblocks:\n  - _block: textImage\n    heading: ${q(a.h)}\n    body: ${q(p.aboutText)}\n    image: ${IMG(3)}\n    imageAlt: ${q(d.alt(a.h))}\n---\n${MARK}\n`)
  }
  console.log('Demo content created. Run: npm run dev')
}

const clean = () => {
  let n = 0
  const walk = (dir) => {
    for (const f of readdirSync(dir, { withFileTypes: true })) {
      const p = `${dir}/${f.name}`
      if (f.isDirectory()) walk(p)
      else if (p.endsWith('.md') && readFileSync(p, 'utf8').includes(MARK)) { rmSync(p); n++ }
    }
  }
  if (existsSync('src/content')) walk('src/content')
  console.log(`Removed ${n} demo files.`)
}

const cmd = process.argv[2]
if (cmd === 'seed') seed()
else if (cmd === 'clean') clean()
else console.log('Usage: node scripts/demo-content.mjs seed|clean')
