import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { Window } from 'happy-dom';
import { translations } from './translations.mjs';

const base = 'https://7eot4.github.io/CODEX-20-foxigym/';
export const pages = { pl: 'index.html', en: 'en.html', uk: 'uk.html' };
const unchanged = new Set(['FOXI', 'GYM', 'FITNESS CLUB · MSZANA DOLNA', 'Starowiejska 2n', 'Galeria Echo Centrum', 'FoxiGym · Galeria Echo Centrum', 'Starowiejska 2n, 34-730 Mszana Dolna', 'info@foxigym.pl', 'foxigym.pl', 'Emilia Wacławik-Kapłon', 'Robert Dudzik']);
export function generatePages(source) {
  const output = {}, missing = new Set();
  for (const [language, file] of Object.entries(pages)) {
    const window = new Window(), d = window.document;
    d.write(source.trim()); d.documentElement.lang = language;
    const dictionary = new Map(translations.map(row => [row[0], row[language === 'en' ? 1 : 2]]));
    function translate(value) {
      const key = value.trim();
      if (language === 'pl' || !key || !/[\p{L}]/u.test(key) || unchanged.has(key) || /^\+48 [\d ]+$/.test(key)) return value;
      if (!dictionary.has(key)) { missing.add(key); return value; }
      return value.replace(key, dictionary.get(key));
    }
    function walk(node) {
      if (node.nodeType === 1 && (node.hasAttribute('data-no-translate') || ['SCRIPT', 'STYLE'].includes(node.tagName))) return;
      if (node.nodeType === 3) {
        node.textContent = node.textContent.replace(/(?<!\+48 )602 221 292/g, '+48 602 221 292').replace(/(?<!\+48 )18 267 03 18/g, '+48 18 267 03 18');
        node.textContent = translate(node.textContent);
      }
      for (const child of [...node.childNodes]) walk(child);
    }
    walk(d.documentElement);
    for (const element of d.querySelectorAll('*')) {
      for (const attribute of ['alt', 'aria-label', 'data-gallery']) {
        if (element.hasAttribute(attribute)) element.setAttribute(attribute, translate(element.getAttribute(attribute)));
      }
    }
    for (const meta of d.querySelectorAll('meta[name="description"],meta[property="og:title"],meta[property="og:description"]')) meta.content = translate(meta.content);
    const picker = d.querySelector('.language-picker');
    picker.querySelector('.current-language').textContent = language === 'uk' ? 'UA' : language.toUpperCase();
    picker.querySelector('[data-language="uk"] .language-code').textContent = 'UA';
    picker.querySelector('summary img').src = `assets/flags/${language === 'en' ? 'gb' : language === 'uk' ? 'ua' : 'pl'}.svg`;
    picker.querySelectorAll('[data-language]').forEach(a => {
      if (a.dataset.language === language) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    d.querySelectorAll('link[rel="alternate"],link[rel="canonical"],meta[property="og:locale"]').forEach(e => e.remove());
    for (const [lang, filename] of Object.entries(pages)) {
      const link = d.createElement('link'); link.rel = 'alternate'; link.hreflang = lang; link.href = base + filename; d.head.append(link);
    }
    const canonical = d.createElement('link'); canonical.rel = 'canonical'; canonical.href = base + file; d.head.append(canonical);
    const locale = d.createElement('meta'); locale.setAttribute('property', 'og:locale'); locale.content = { pl: 'pl_PL', en: 'en_GB', uk: 'uk_UA' }[language]; d.head.append(locale);
    if (language === 'en') { d.querySelector('#best-total').textContent = 'PLN 149'; }
    output[file] = '<!doctype html>\n' + d.documentElement.outerHTML + '\n';
    window.happyDOM.abort();
  }
  if (missing.size) throw new Error('Missing translations:\n' + [...missing].join('\n'));
  return output;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const result = generatePages(readFileSync('index.html', 'utf8'));
  for (const [file, html] of Object.entries(result)) {
    if (process.argv.includes('--check')) {
      if (readFileSync(file, 'utf8').replace(/\r\n/g, '\n') !== html) throw new Error(`Regenerate ${file}: npm run build`);
    } else writeFileSync(file, html);
  }
  console.log('PL / EN / UK: complete translations and reciprocal language links verified.');
}
