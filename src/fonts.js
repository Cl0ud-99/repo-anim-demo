// Load the four font families from vendor/@fontsource (copied from node_modules so the static site works without npm) before any canvas drawing.
const F = new URL('../vendor/@fontsource', import.meta.url).href;
const LIST = [
  ['Rammetto One', `${F}/rammetto-one/files/rammetto-one-latin-400-normal.woff2`, '400'],
  ['Outfit', `${F}/outfit/files/outfit-latin-400-normal.woff2`, '400'],
  ['Outfit', `${F}/outfit/files/outfit-latin-500-normal.woff2`, '500'],
  ['Outfit', `${F}/outfit/files/outfit-latin-600-normal.woff2`, '600'],
  ['Outfit', `${F}/outfit/files/outfit-latin-700-normal.woff2`, '700'],
  ['Outfit', `${F}/outfit/files/outfit-latin-800-normal.woff2`, '800'],
  ['JetBrains Mono', `${F}/jetbrains-mono/files/jetbrains-mono-latin-400-normal.woff2`, '400'],
  ['JetBrains Mono', `${F}/jetbrains-mono/files/jetbrains-mono-latin-500-normal.woff2`, '500'],
  ['JetBrains Mono', `${F}/jetbrains-mono/files/jetbrains-mono-latin-700-normal.woff2`, '700'],
  ['Instrument Serif', `${F}/instrument-serif/files/instrument-serif-latin-400-normal.woff2`, '400'],
  ['Instrument Serif', `${F}/instrument-serif/files/instrument-serif-latin-400-italic.woff2`, '400', 'italic'],
];
export async function loadFonts() {
  await Promise.all(LIST.map(async ([fam, url, weight, style]) => {
    const f = new FontFace(fam, `url(${url})`, { weight, style: style || 'normal' });
    await f.load(); document.fonts.add(f);
  }));
  await document.fonts.ready;
}
