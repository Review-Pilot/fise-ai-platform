import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const css = readFileSync(new URL('../public/dashboard-v2.css', import.meta.url), 'utf8');
const block = (start) => css.slice(css.indexOf(start), css.indexOf('}', css.indexOf(start)));
const token = (source, name) => source.match(new RegExp(`--${name}:(#[0-9a-f]{3,6})`, 'i'))[1];
const luminance = (hex) => {
  const full = hex.length === 4 ? hex.replace(/[0-9a-f]/gi, '$&$&') : hex;
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(full.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

test('black dashboard palette keeps text and icons readable on every surface', () => {
  const dark = block('body.app:not(.app-auth){color-scheme:dark');
  for (const surface of ['paper', 'surface', 'g100'])
    for (const text of ['ink', 'muted', 'g500', 'g600', 'g700', 'ok', 'danger'])
      assert.ok(contrast(token(dark, text), token(dark, surface)) >= 4.5, `${text} on ${surface}`);
  assert.ok(contrast(token(dark, 'on-ink'), token(dark, 'ink')) >= 4.5);
});

test('sign-in pages keep the light palette', () => {
  const light = block('body.app{');
  assert.equal(token(light, 'surface'), '#fff');
  assert.equal(token(light, 'ink'), '#0a0a0a');
});
