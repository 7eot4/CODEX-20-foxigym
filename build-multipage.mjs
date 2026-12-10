import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { Window } from 'happy-dom';
import { pathToFileURL } from 'node:url';
import { generatePages } from './build-languages.mjs';

const sections = ['oferta', 'karnety', 'klub', 'wejscie', 'fitness', 'grafik', 'kadra', 'pytania', 'kontakt'];
const labels = {
  pl: ['Trening', 'Karnety', 'Wnętrze', 'Jak wejść?', 'Fitness', 'Grafik', 'Kadra', 'Pytania', 'Kontakt'],
  en: ['Training', 'Passes', 'Inside the gym', 'How to get in', 'Fitness', 'Timetable', 'Our team', 'Questions', 'Contact'],
  uk: ['Тренування', 'Абонементи', 'Інтер’єр', 'Як увійти?', 'Фітнес', 'Розклад', 'Команда', 'Запитання', 'Контакти'],
};
const rootFiles = { pl: 'index.html', en: 'en.html', uk: 'uk.html' };
export const pageFile = (language, id) => `${language === 'pl' ? '' : language + '-'}${id === 'home' ? 'index' : id}.html`;

export function generateMultiPages(source) {
  const sourcePages = generatePages(source), output = {};
  for (const language of ['pl', 'en', 'uk']) {
    for (const id of ['home', ...sections]) {
      const w = new Window(), d = w.document;
      d.write(sourcePages[rootFiles[language]]);
      const owners = new Map();
      sections.forEach(section => {
        const root = d.getElementById(section);
        owners.set(section, section);
        root.querySelectorAll('[id]').forEach(node => owners.set(node.id, section));
      });
      const main = d.querySelector('main');
      for (const child of [...main.children]) {
        if (id === 'home' ? child.matches('section[id]') : child.id !== id) child.remove();
      }
      d.body.classList.add('multipage');
      if (id !== 'home') {
        const heading = main.querySelector('h2');
        const title = d.createElement('h1');
        title.className = 'page-title'; title.innerHTML = heading.innerHTML; heading.replaceWith(title);
      }
      if (id === 'fitness') {
        main.querySelector('a[href="#grafik"]').textContent = { pl: 'Otwórz grafik zajęć', en: 'Open the timetable', uk: 'Відкрити розклад занять' }[language];
        main.querySelector('#fitness > div > .fine').textContent = {
          pl: 'Na podstronie grafiku znajdziesz czytelną rozpiskę i odnośnik do oryginalnej publikacji klubu.',
          en: 'The timetable page includes a readable schedule and a link to the club’s original publication.',
          uk: 'На сторінці розкладу є зручна таблиця й посилання на оригінальну публікацію клубу.',
        }[language];
      }
      if (id !== 'klub') d.querySelector('#gallery-dialog')?.remove();
      if (id !== 'home') d.querySelector('link[rel="preload"][as="image"]')?.remove();
      const nav = d.querySelector('#navigation'); nav.replaceChildren();
      sections.forEach((section, index) => {
        const a = d.createElement('a'); a.href = pageFile(language, section); a.textContent = labels[language][index];
        if (section === id) a.setAttribute('aria-current', 'page');
        nav.append(a);
      });
      for (const a of d.querySelectorAll('a[href^="#"]')) {
        const hash = a.getAttribute('href').slice(1), owner = owners.get(hash);
        if (owner && owner !== id) a.setAttribute('href', pageFile(language, owner) + (hash === owner ? '' : '#' + hash));
      }
      for (const node of d.querySelectorAll('[src],[href]')) {
        for (const attr of ['src', 'href']) {
          const value = node.getAttribute(attr);
          if (value && (value.startsWith('assets/') || ['style.css', 'app.js', 'raport.html'].includes(value))) node.setAttribute(attr, '../' + value);
        }
      }
      d.querySelectorAll('.brand-mark,.original-brand').forEach(a => { a.href = pageFile(language, 'home'); });
      d.querySelectorAll('[data-language]').forEach(a => { a.href = pageFile(a.dataset.language, id); });
      d.querySelector('link[rel="canonical"]').href = 'https://7eot4.github.io/CODEX-20-foxigym/podstrony/' + pageFile(language, id);
      d.querySelectorAll('link[rel="alternate"]').forEach(a => { a.href = 'https://7eot4.github.io/CODEX-20-foxigym/podstrony/' + pageFile(a.hreflang, id); });
      if (id !== 'home') d.title = labels[language][sections.indexOf(id)] + ' — FoxiGym';
      d.querySelector('meta[property="og:title"]')?.setAttribute('content', d.title);
      const back = d.createElement('a'); back.href = '../' + rootFiles[language];
      back.textContent = { pl: 'Wersja przewijana', en: 'Scrolling version', uk: 'Версія з прокручуванням' }[language];
      d.querySelector('footer>div:not(.social-icons)').append(back);
      output[pageFile(language, id)] = '<!doctype html>\n' + d.documentElement.outerHTML + '\n';
      w.happyDOM.abort();
    }
  }
  return output;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  mkdirSync('podstrony', { recursive: true });
  for (const [file, html] of Object.entries(generateMultiPages(readFileSync('index.html', 'utf8')))) writeFileSync('podstrony/' + file, html);
  console.log('Multipage version: 30 pages generated from the shared source.');
}
