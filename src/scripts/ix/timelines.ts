/**
 * The site's animations, transcribed one-to-one from the Webflow
 * Interactions (IX3) export so they behave exactly as before.
 * The runner in ./runner.ts plays them with GSAP, ScrollTrigger and SplitText,
 * the same libraries Webflow used.
 *
 * tt (tween type): 0 = to, 1 = from, 2 = fromTo.
 * Property values are [from, to]; null means "the element's current value".
 * Positions and durations are in seconds.
 */

export type Target =
  | { class: string } // ".a.b" compound class, written as "a.b"
  | { selector: string } // any CSS selector
  | { selector: string; descendants: string } // descendants of a selector
  | { trigger: true } // the element that fired the trigger
  | { triggerChildren: true }; // its direct children

export interface SplitConfig {
  type: 'chars' | 'words' | 'lines';
  mask?: 'chars' | 'words' | 'lines';
}

export interface Stagger {
  each?: number;
  amount?: number;
  from?: 'start' | 'center' | 'end' | 'edges' | 'random';
  grid?: 'auto';
  ease?: string;
}

export interface Action {
  targets: Target[];
  tt: 0 | 1 | 2;
  duration?: number;
  position?: number;
  ease?: string;
  stagger?: Stagger;
  repeat?: number;
  yoyo?: boolean;
  props: Record<string, [string | number | null, string | number | null]>;
  split?: SplitConfig;
}

export interface ScrollConfig {
  start: string;
  end: string;
  scrub: number | null;
  /** toggleActions: enter leave enterBack leaveBack */
  actions: string;
}

export type Trigger =
  | { type: 'load' }
  | { type: 'hover'; on: Target }
  | { type: 'scroll'; on: Target; scroll: ScrollConfig };

export interface Interaction {
  id: string;
  /** Limit to pages (matches <html data-page>). Omit for site-wide. */
  pages?: string[];
  trigger: Trigger;
  actions: Action[];
}

const playOnEnter = 'play none none none';

export const interactions: Interaction[] = [
  // Page load: hero heading, icon, subtitle, "See showreel" and nav fade in.
  {
    id: 'i-00003d2a',
    trigger: { type: 'load' },
    actions: [
      {
        targets: [{ class: 'heading-style-h1' }],
        tt: 1,
        duration: 1,
        position: 0.3,
        stagger: { each: 0.05 },
        ease: 'power3.in',
        props: { opacity: [0, null] },
        split: { type: 'chars', mask: 'chars' },
      },
      {
        targets: [{ class: 'hero-icon' }],
        tt: 2,
        duration: 0.99,
        position: 1.9,
        ease: 'none',
        props: { scale: [0, 1] },
      },
      {
        targets: [{ class: 'hero-subtitle-text' }],
        tt: 1,
        duration: 0.65,
        position: 0.77,
        stagger: { amount: 1 },
        ease: 'power3.in',
        props: { opacity: [0, null] },
        split: { type: 'words' },
      },
      {
        targets: [{ class: 'hero_bottom' }],
        tt: 1,
        duration: 0.4,
        position: 2.89,
        ease: 'power3.in',
        props: { opacity: [0, null], yPercent: [100, null] },
        split: { type: 'chars', mask: 'chars' },
      },
      {
        targets: [{ class: 'nav_component' }],
        tt: 2,
        duration: 0.6,
        position: 2,
        ease: 'power2.in',
        props: { opacity: [0, 1], y: ['-1rem', '0rem'] },
      },
    ],
  },

  // Button hover: text rolls up to reveal its copy.
  {
    id: 'i-29e7dd77',
    trigger: { type: 'hover', on: { class: 'button' } },
    actions: [
      {
        targets: [{ selector: '.button_text' }],
        tt: 0,
        duration: 0.4,
        position: 0,
        repeat: 0,
        yoyo: true,
        stagger: { amount: 0.1, from: 'end' },
        ease: 'power2.in',
        props: { y: [null, '-2rem'] },
        split: { type: 'words' },
      },
    ],
  },

  // Nav link hover: letters roll up.
  {
    id: 'i-2ff6f95c',
    trigger: { type: 'hover', on: { class: 'nav_link' } },
    actions: [
      {
        targets: [{ triggerChildren: true }],
        tt: 2,
        duration: 0.4,
        position: 0,
        stagger: { amount: 0.05, ease: 'power2.in', from: 'end', grid: 'auto' },
        ease: 'power1.in',
        props: { y: ['0rem', '-1.7rem'] },
        split: { type: 'chars', mask: 'lines' },
      },
    ],
  },

  // Centred section headings: words fade in when scrolled into view.
  {
    id: 'i-412b4471',
    trigger: {
      type: 'scroll',
      on: { class: 'page-headings.text-align-center' },
      scroll: { start: 'top bottom', end: 'bottom top', scrub: null, actions: playOnEnter },
    },
    actions: [
      {
        targets: [{ triggerChildren: true }],
        tt: 1,
        duration: 0.25,
        position: 0,
        stagger: { each: 0.02 },
        ease: 'none',
        props: { opacity: [0, null] },
        split: { type: 'words' },
      },
    ],
  },

  // Hero shrinks slightly as you scroll past it.
  {
    id: 'i-4ed6eedd',
    trigger: {
      type: 'scroll',
      on: { class: 'section_hero' },
      scroll: { start: 'top bottom', end: 'bottom top', scrub: 0.8, actions: playOnEnter },
    },
    actions: [
      {
        targets: [{ trigger: true }],
        tt: 2,
        duration: 0.25,
        position: 0,
        ease: 'none',
        props: { scale: [1, 0.9] },
      },
    ],
  },

  // Any button: logo icon spins on hover.
  {
    id: 'i-8027e27c',
    trigger: { type: 'hover', on: { selector: '.button, .button-form' } },
    actions: [
      {
        targets: [{ selector: '.button-image' }],
        tt: 0,
        duration: 0.7,
        ease: 'power3.out',
        props: { rotation: [null, '180deg'] },
      },
    ],
  },

  // Showreel: card grows to full size, title letters and button fade in.
  {
    id: 'i-8c1b9cf6',
    trigger: {
      type: 'scroll',
      on: { selector: '.track-cta' },
      scroll: { start: 'top top', end: 'bottom bottom', scrub: 0.8, actions: playOnEnter },
    },
    actions: [
      {
        targets: [{ selector: '.cta-video_background' }],
        tt: 2,
        duration: 0.86,
        position: 0,
        ease: 'power2.in',
        props: { scale: [0.5, 1] },
      },
      {
        targets: [{ selector: '.cta_content', descendants: '.text-style-allcaps' }],
        tt: 2,
        duration: 0.25,
        position: 0.54,
        stagger: { amount: 0.5 },
        props: { opacity: [0, 1], y: ['1rem', '0rem'] },
        split: { type: 'chars' },
      },
      {
        targets: [{ selector: '.button-wrap' }],
        tt: 2,
        duration: 0.25,
        position: 0.63,
        props: { opacity: [0, 1] },
      },
    ],
  },

  // "Film making & Storytelling": three photos fly up and settle at an angle.
  {
    id: 'i-c75c007a',
    trigger: {
      type: 'scroll',
      on: { selector: '.track' },
      scroll: { start: 'top bottom', end: 'bottom bottom', scrub: 0.8, actions: playOnEnter },
    },
    actions: [
      {
        targets: [{ selector: '.photo-wrap_first' }],
        tt: 2,
        duration: 0.25,
        position: 0,
        ease: 'power1.in',
        props: { y: ['140vh', '0vh'], rotation: ['40deg', '1deg'] },
      },
      {
        targets: [{ selector: '.photo-wrap_second' }],
        tt: 2,
        duration: 0.25,
        position: 0.15,
        ease: 'power1.in',
        props: { y: ['140vh', '0vh'], rotation: ['-40deg', '6deg'] },
      },
      {
        targets: [{ selector: '.photo-wrap_third' }],
        tt: 2,
        duration: 0.25,
        position: 0.3,
        ease: 'power1.in',
        props: { y: ['140vh', '0vh'], rotation: ['40deg', '-3deg'] },
      },
    ],
  },

  // Home page load: "EFBH" letters rise in.
  {
    id: 'i-08dd189f',
    pages: ['home'],
    trigger: { type: 'load' },
    actions: [
      {
        targets: [{ class: 'is-word.is-1' }],
        tt: 1,
        position: 0,
        ease: 'expo.out',
        props: { opacity: [0, null], yPercent: [80, null] },
      },
      {
        targets: [{ class: 'is-word.is-1' }],
        tt: 1,
        duration: 0.25,
        position: 0.5,
        stagger: { each: 0.05 },
        ease: 'power3.in',
        props: { opacity: [0, null], yPercent: [-100, null] },
      },
    ],
  },
  {
    id: 'i-3325159c',
    pages: ['home'],
    trigger: { type: 'load' },
    actions: [
      {
        targets: [{ class: 'is-word' }],
        tt: 2,
        position: 0,
        ease: 'power2.in',
        props: { opacity: [0, 1], yPercent: [40, 0] },
      },
      {
        targets: [{ class: 'hero-subtitle-text' }],
        tt: 2,
        position: 0.5,
        ease: 'power2.in',
        props: { opacity: [0, 1], yPercent: [40, 0] },
      },
    ],
  },
];
