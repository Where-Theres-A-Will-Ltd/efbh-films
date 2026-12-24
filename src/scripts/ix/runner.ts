/**
 * Plays the interactions in ./timelines.ts with GSAP.
 * A small stand-in for the Webflow IX3 runtime, covering the features this site uses.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import type { Action, Interaction, SplitConfig, Target } from './timelines';

gsap.registerPlugin(ScrollTrigger, SplitText);

type Scope = Element | Document;

function selectorFor(target: Target): string | null {
  if ('class' in target) return '.' + target.class;
  if ('selector' in target) return target.selector;
  return null;
}

/** Elements matching a trigger definition (always document-wide). */
function triggerElements(target: Target): Element[] {
  const sel = selectorFor(target);
  return sel ? Array.from(document.querySelectorAll(sel)) : [];
}

/**
 * Resolve an action's targets. Inside a hover or scroll trigger, selectors are
 * looked up within the trigger element first, then across the page.
 */
function resolveTargets(targets: Target[], trigger: Element | null): Element[] {
  const out: Element[] = [];
  for (const t of targets) {
    if ('trigger' in t) {
      if (trigger) out.push(trigger);
    } else if ('triggerChildren' in t) {
      if (trigger) out.push(...Array.from(trigger.children));
    } else if ('descendants' in t) {
      const scope: Scope = trigger ?? document;
      let roots = Array.from(scope.querySelectorAll(t.selector));
      if (!roots.length) roots = Array.from(document.querySelectorAll(t.selector));
      for (const r of roots) out.push(...Array.from(r.querySelectorAll(t.descendants)));
    } else {
      const sel = selectorFor(t)!;
      let found: Element[] = trigger ? Array.from(trigger.querySelectorAll(sel)) : [];
      if (!found.length) found = Array.from(document.querySelectorAll(sel));
      out.push(...found);
    }
  }
  return out;
}

interface SplitEntry {
  instance: SplitText;
  types: Set<string>;
}
const registry = new Map<Element, SplitEntry>();

const ORDER = ['lines', 'words', 'chars'] as const;

/** Inline styles Webflow applied to split pieces. */
function styleSplit(s: SplitText, mask?: string) {
  const groups: [Element[], string][] = [
    [s.lines, 'block'],
    [s.words, 'inline-block'],
    [s.chars, 'inline-block'],
  ];
  if (mask) groups.push([s.masks, mask === 'lines' ? 'block' : 'inline-block']);
  for (const [els, display] of groups) {
    for (const el of els) {
      (el as HTMLElement).style.position = 'relative';
      (el as HTMLElement).style.display = display;
    }
  }
}

/**
 * Split every element a timeline animates by letter/word/line, once, combining
 * what all its actions need (as Webflow did), so tweens share the same pieces.
 */
function splitForTimeline(actions: Action[], trigger: Element | null) {
  const needs = new Map<Element, { types: Set<string>; masks: Set<string> }>();
  for (const a of actions) {
    if (!a.split) continue;
    for (const el of resolveTargets(a.targets, trigger)) {
      if (el === document.body) continue;
      const n = needs.get(el) ?? { types: new Set<string>(), masks: new Set<string>() };
      needs.set(el, n);
      n.types.add(a.split.type);
      if (a.split.mask) n.masks.add(a.split.mask);
    }
  }
  for (const [el, { types, masks }] of needs) {
    if (types.has('chars')) types.add('words');
    const existing = registry.get(el);
    if (existing && [...types].every((t) => existing.types.has(t))) continue;
    if (existing) {
      existing.instance.revert();
      existing.types.forEach((t) => types.add(t));
    }
    const mask = ORDER.find((m) => masks.has(m));
    const type = ORDER.filter((t) => types.has(t)).join(', ');
    const vars: SplitText.Vars = {
      type,
      tag: 'span',
      linesClass: 'gsap_split_line++',
      wordsClass: 'gsap_split_word++',
      charsClass: 'gsap_split_letter++',
      ...(mask ? { mask } : {}),
    };
    if (types.has('lines')) {
      vars.autoSplit = true;
      vars.onSplit = (self: SplitText) => styleSplit(self, mask);
    }
    const instance = SplitText.create(el as HTMLElement, vars);
    styleSplit(instance, mask);
    registry.set(el, { instance, types });
  }
}

/** The split pieces of the requested type, or the elements themselves if unsplit. */
function splitPieces(elements: Element[], type: SplitConfig['type']): Element[] {
  const out: Element[] = [];
  for (const el of elements) {
    const entry = registry.get(el);
    if (entry?.types.has(type)) out.push(...(entry.instance[type] as Element[]));
  }
  return out.length ? out : elements;
}

function normalise(prop: string, value: string | number | null): string | number | null {
  if (value === null) return null;
  if (typeof value === 'number') return value;
  // Webflow writes opacity, scale and *Percent as "40%"; GSAP wants plain numbers.
  if (value.endsWith('%') && (prop === 'opacity' || prop === 'scale')) return parseFloat(value) / 100;
  if (value.endsWith('%') && prop.endsWith('Percent')) return parseFloat(value);
  return value;
}

function addAction(tl: gsap.core.Timeline, action: Action, trigger: Element | null, immediateRender: boolean) {
  let targets = resolveTargets(action.targets, trigger);
  if (!targets.length) return;
  if (action.split) targets = splitPieces(targets, action.split.type);

  const from: gsap.TweenVars = {};
  const to: gsap.TweenVars = {};
  for (const [prop, [a, b]] of Object.entries(action.props)) {
    const fa = normalise(prop, a);
    const fb = normalise(prop, b);
    if (fa !== null) from[prop] = fa;
    if (fb !== null) to[prop] = fb;
  }

  const vars: gsap.TweenVars = { force3D: true, duration: action.duration ?? 0.5 };
  if (!immediateRender) vars.immediateRender = false;
  if (action.ease) vars.ease = action.ease;
  if (action.stagger) vars.stagger = { ...action.stagger } as gsap.StaggerVars;
  if (action.repeat != null) vars.repeat = action.repeat;
  if (action.yoyo != null) vars.yoyo = action.yoyo;
  const pos = action.position ?? 0;

  if (action.tt === 1) tl.from(targets, { ...vars, ...from }, pos);
  else if (action.tt === 2) tl.fromTo(targets, { ...from }, { ...vars, ...to }, pos);
  else tl.to(targets, { ...vars, ...to }, pos);
}

/**
 * Add a timeline's actions. As in Webflow, when a later from/fromTo action
 * animates a property an earlier action already animated on the same targets,
 * it does not render its start state immediately (so the two chain cleanly).
 */
function addActions(tl: gsap.core.Timeline, actions: Action[], trigger: Element | null) {
  splitForTimeline(actions, trigger);
  const seen = new Map<string, Set<string>>();
  for (const action of actions) {
    const key = JSON.stringify(action.targets) + (action.split ? `_split_${action.split.type}` : '');
    const props = seen.get(key) ?? new Set<string>();
    seen.set(key, props);
    let immediate = true;
    for (const prop of Object.keys(action.props)) {
      if (props.has(prop)) {
        if (action.tt !== 0) immediate = false;
      } else props.add(prop);
    }
    addAction(tl, action, trigger, immediate);
  }
}

function build(ix: Interaction) {
  const { trigger } = ix;

  if (trigger.type === 'load') {
    const tl = gsap.timeline();
    addActions(tl, ix.actions, null);
    return;
  }

  for (const el of triggerElements(trigger.on)) {
    if (trigger.type === 'hover') {
      const tl = gsap.timeline({ paused: true });
      addActions(tl, ix.actions, el);
      el.addEventListener('mouseenter', () => tl.play());
      el.addEventListener('mouseleave', () => tl.reverse());
    } else {
      const { start, end, scrub, actions } = trigger.scroll;
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: el,
          start: `clamp(${start})`,
          end: `clamp(${end})`,
          ...(scrub != null ? { scrub } : { toggleActions: actions }),
        },
      });
      addActions(tl, ix.actions, el);
    }
  }
}

export function runInteractions(all: Interaction[]) {
  const page = document.documentElement.dataset.page ?? 'other';
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduceMotion) {
    for (const ix of all) {
      if (ix.pages && !ix.pages.includes(page)) continue;
      build(ix);
    }
  }
  document.documentElement.classList.add('w-mod-ix3');
  ScrollTrigger.refresh();
}
