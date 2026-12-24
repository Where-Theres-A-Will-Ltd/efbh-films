# Rebuild notes

How the Webflow export was carried over, and what was deliberately changed.

## Kept the same

- **Styles:** `src/styles/site.css` is the Webflow stylesheet unchanged, except
  for font and image paths. `webflow.css` and `normalize.css` are the Webflow
  originals. Rebuild-only rules are in `overrides.css`.
- **Markup:** components use the same element structure and class names as the
  export, so every style applies as before.
- **Animations:** every Webflow interaction (page load, hover, scroll) is
  transcribed in `src/scripts/ix/timelines.ts` with its original timings and
  easing, and played with GSAP 3.15.0, ScrollTrigger and SplitText, the versions
  Webflow loaded. The FAQ accordion, carousel arrows and mobile menu reproduce
  Webflow's own timings.
- **Carousel:** the same Swiper settings.
- **Analytics:** the same Google Analytics tag (`G-B8628LG0RN`).

The rebuild was compared with the export in a headless browser at 1440, 820 and
390 px wide: section positions match to the pixel, and screenshots of the load
animation, scroll animations and hover states match.

## Changed on purpose

- No jQuery or Webflow runtime (about 470 KB of JavaScript removed).
- Images are optimised at build time (AVIF/WebP with responsive sizes) instead of
  Webflow's hand-made copies; image files got descriptive names.
- Fonts converted to WOFF2 and self-hosted, including Prata (was Google Fonts).
- YouTube background embeds load lazily.
- Contact form posts to Web3Forms instead of Webflow Forms. Its submit control
  was a plain link that could not submit; it is now a real button, and its hover
  text "Book a Visit" now reads "Send enquiry". Name, email and message are required.
- Nav links on the contact page pointed to `#`; they now go to the home page sections.
- The "Work with me" button under "Film making & Storytelling" pointed to `#`; it
  now goes to the contact page.
- The two sections with the duplicate id `film-types` are now `film-types` and `press`.
- The 404 page keeps the Webflow design; the unused 401 and style guide pages were dropped.
- Meta description rewritten (the Webflow one mentioned weddings).

## Still to check with the client

- The placeholder testimonial ("Lorem ipsum..." by Josie Nash) is still live, as on Webflow.
- Client logos (Quorn, Hugo Boss, Champion, Chloé, Lovat and a black wordmark) are
  shown exactly as on Webflow; confirm they are all real clients.
- The live domain, then set `SITE_URL`.
