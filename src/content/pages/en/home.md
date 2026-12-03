---
title: "Home (demo data)"
description: "Sample home page for testing the blocks."
blocks:
  - _block: hero
    heading: "Makeup that enhances your natural look"
    subheading: "Bridal makeup, lessons and special effects in Szczecin and the surrounding area."
    image: ../../../assets/images/projects/project-image-1.png
    imageAlt: "Sample photo: Makeup that enhances your natural look"
    ctaLabel: "Book now"
    ctaHref: /contact
  - _block: textImage
    heading: "About me"
    body: "I am a **makeup artist** with several years of experience, working on shoots, in theatre and with private clients."
    image: ../../../assets/images/projects/project-image-2.png
    imageAlt: ""
    imagePosition: left
  - _block: serviceCards
    heading: "Services"
    cards:
      - title: "Bridal makeup"
        text: "A trial and wedding-day makeup that lasts all day."
        linkLabel: "Read more"
        linkHref: "#packages"
      - title: "Makeup lessons"
        text: "One-to-one lessons for day and evening makeup, including mature skin."
        linkLabel: "Read more"
        linkHref: "#packages"
      - title: "Training for makeup artists"
        text: "Courses and workshops for makeup artists and makeup schools."
        linkLabel: "Read more"
        linkHref: "#packages"
  - _block: packages
    heading: "Packages and prices"
    offers: [src/content/offer/en/demo-slubny.md, src/content/offer/en/demo-lekcje.md, src/content/offer/en/demo-szkolenia.md]
  - _block: gallery
    heading: "Portfolio"
    showFilters: true
  - _block: gallery
    heading: "SFX makeup"
    category: src/content/categories/en/sfx.md
  - _block: faq
    heading: "Frequently asked questions"
    items: [src/content/faq/en/demo-1.md, src/content/faq/en/demo-2.md, src/content/faq/en/demo-3.md]
  - _block: testimonials
    heading: "Client testimonials"
    items: [src/content/testimonials/en/demo-1.md, src/content/testimonials/en/demo-2.md, src/content/testimonials/en/demo-3.md]
  - _block: bookingWindow
    heading: "Lesson booking"
    text: "Places are limited."
    opensAt: 2020-01-01
    closesAt: 2099-12-31
    buttonLabel: "Sign up"
    buttonHref: /contact
  - _block: contactInfo
    heading: "Contact"
    hours: "Mon–Thu, 9:00–17:00"
  - _block: cta
    heading: "Let's talk about your makeup"
    text: "Write to me and I will reply within a day."
    buttonLabel: "Send a message"
    buttonHref: /contact
---

Page content below the blocks (from the "Content" field).

<!-- demo-content -->
