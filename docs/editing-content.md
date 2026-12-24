# Editing content

Most text lives in `src/data/site.ts`:

- `testimonials` - quote and author for each slide.
- `faqs` - question and answer. Answers may contain simple HTML such as `<strong>`.
- `services` and `press` - card title and image file name.
- `clients` - logo file and alt text. SVG logos live in `public/images/`; raster
  logos go in `src/assets/images/` with `optimised: true`.
- `showreel` and `captureVideo` - YouTube video IDs.

Section copy that only appears once (hero line, "Film making & Storytelling",
the "I'm Ed" paragraphs) is written directly in its component in `src/components/`.

## Images

Put the full-size original in `src/assets/images/` and refer to it by file name.
The build creates AVIF and WebP versions at the right sizes, so there is no need
to resize by hand.

## Animations

The animation timings are in `src/scripts/ix/timelines.ts`, copied from Webflow
Interactions. Each entry names its trigger (load, hover or scroll), the elements
it moves, and the values. Change numbers there to tweak a movement.
