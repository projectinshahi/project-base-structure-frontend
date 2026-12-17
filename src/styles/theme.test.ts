import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

/**
 * Guards rebranding: every text/background token pair in theme.css must keep WCAG AA contrast
 * (4.5:1) in light and dark mode.
 */
const css = readFileSync('src/styles/theme.css', 'utf8');
const tokens = (block: string) =>
  Object.fromEntries(
    [...block.matchAll(/--([a-z-]+):\s*(#[0-9a-f]{6})/gi)].map((m) => [m[1], m[2]]),
  );
const light = tokens(css.slice(css.indexOf(':root'), css.indexOf('.dark')));
const dark = { ...light, ...tokens(css.slice(css.indexOf('.dark'))) };

const luminance = (hex: string) => {
  const [r = 0, g = 0, b = 0] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
};

const PAIRS: [string, string][] = [
  ['background', 'foreground'],
  ['background', 'muted-foreground'],
  ['card', 'muted-foreground'],
  ['background', 'primary'],
  ['primary', 'primary-foreground'],
  ['primary-soft', 'primary'],
  ['signal', 'signal-foreground'],
  ...['destructive', 'success', 'warning', 'info'].flatMap((s): [string, string][] => [
    [s, `${s}-foreground`],
    [`${s}-soft`, s],
  ]),
  ['sidebar', 'sidebar-foreground'],
];

describe.each([
  ['light', light],
  ['dark', dark],
])('%s theme contrast', (_mode, theme) => {
  it.each(PAIRS)('%s / %s ≥ 4.5:1', (bg, fg) => {
    const [a, b] = [theme[bg], theme[fg]];
    expect(a && b, `missing --${bg} or --${fg}`).toBeTruthy();
    expect(contrast(a as string, b as string)).toBeGreaterThanOrEqual(4.5);
  });
});
