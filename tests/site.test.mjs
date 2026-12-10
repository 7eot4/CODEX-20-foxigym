import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { Window } from 'happy-dom';
import { comparePlans } from '../pricing.mjs';
import { ui } from '../language.mjs';
import { generatePages } from '../build-languages.mjs';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const script = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const report = readFileSync(new URL('../raport.html', import.meta.url), 'utf8');

function setup(secure = true, language = 'pl', beforeScript = () => {}) {
  const window = new Window({ url: 'https://example.com/foxigym/' });
  // Happy DOM does not infer secure-context status from HTTPS.
  Object.defineProperty(window, 'isSecureContext', { value: secure });
  window.document.write(language === 'pl' ? html : readFileSync(new URL(`../${language}.html`, import.meta.url), 'utf8'));
  window.comparePlans = comparePlans;
  window.ui = ui;
  const dialog = window.document.querySelector('dialog');
  // Modal rendering and native Escape behavior require a real browser.
  dialog.showModal = () => { dialog.open = true; };
  dialog.close = () => { dialog.open = false; dialog.dispatchEvent(new window.Event('close')); };
  beforeScript(window);
  window.eval(script.replace("import { comparePlans } from './pricing.mjs';", 'const comparePlans = window.comparePlans;').replace("import { ui } from './language.mjs';", 'const ui = window.ui;'));
  return window;
}

test('calculator changes recommendation at actual breakpoints and adds membership once', () => {
  for (const fee of [false, true]) {
    for (let visits = 1; visits <= 24; visits++) {
      const result = comparePlans(visits, fee);
      const expectedId = visits <= 5 ? 'single' : visits <= 8 ? 'eight' : 'open';
      const base = visits <= 5 ? visits * 25 : visits <= 8 ? 129 : 155;
      assert.equal(result.id, expectedId);
      assert.equal(result.total, base + (fee ? 20 : 0));
      assert.equal(result.perVisit, result.total / visits);
    }
  }
  for (const invalid of [0, 25, 1.5, NaN, '8']) assert.throws(() => comparePlans(invalid), RangeError);
});

test('slider and membership checkbox update visible result and selected card', () => {
  const w = setup(), d = w.document;
  assert.equal(d.querySelector('#best-plan').textContent, '8 wejść');
  const range = d.querySelector('#visits'); range.value = '9'; range.dispatchEvent(new w.Event('input'));
  assert.equal(d.querySelector('#best-plan').textContent, 'Open miesiąc');
  assert.match(d.querySelector('#best-total').textContent, /175/);
  const checkbox = d.querySelector('#new-member'); checkbox.checked = false; checkbox.dispatchEvent(new w.Event('change'));
  assert.match(d.querySelector('#best-total').textContent, /155/);
  assert.equal(d.querySelectorAll('.is-recommended').length, 1);
  assert.equal(d.querySelector('.is-recommended').dataset.plan, 'open');
  range.value = '1'; range.dispatchEvent(new w.Event('input'));
  assert.match(d.querySelector('#best-total').textContent, /25/);
  w.happyDOM.abort();
});

test('access guide handles all steps, boundaries, full view and print restoration', () => {
  const w = setup(), d = w.document;
  const visible = () => [...d.querySelectorAll('.access-step')].filter(e => !e.hidden);
  const prev = d.querySelector('#previous-step'), next = d.querySelector('#next-step');
  assert.equal(visible()[0].dataset.step, '0'); assert.ok(prev.disabled);
  for (let i = 1; i < 4; i++) { next.click(); assert.equal(visible()[0].dataset.step, String(i)); }
  assert.ok(next.disabled); prev.click(); assert.equal(visible()[0].dataset.step, '2');
  d.querySelector('#show-all-steps').click(); assert.equal(visible().length, 4); assert.ok(next.disabled);
  d.querySelector('#show-all-steps').click(); assert.equal(visible().length, 1);
  w.dispatchEvent(new w.Event('beforeprint')); assert.equal(visible().length, 4);
  w.dispatchEvent(new w.Event('afterprint')); assert.equal(visible().length, 1);
  w.happyDOM.abort();
});

test('mobile menu exposes state, closes on link and Escape', () => {
  const w = setup(), d = w.document, menu = d.querySelector('.menu-toggle');
  assert.equal(menu.hidden, false); menu.click(); assert.equal(menu.getAttribute('aria-expanded'), 'true');
  assert.ok(d.querySelector('.site-header').classList.contains('menu-open'));
  d.querySelector('#navigation a').click(); assert.equal(menu.getAttribute('aria-expanded'), 'false');
  assert.equal(d.querySelector('.site-header').classList.contains('menu-open'), false);
  menu.click(); menu.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  assert.equal(menu.getAttribute('aria-expanded'), 'false'); assert.equal(d.activeElement, menu);
  w.happyDOM.abort();
});

test('gallery opens selected image, wraps, handles arrow keys and returns focus to opener', () => {
  const w = setup(), d = w.document, links = d.querySelectorAll('[data-gallery]'), dialog = d.querySelector('dialog');
  links[0].click(); assert.ok(dialog.open); assert.ok(d.body.classList.contains('modal-open'));
  d.querySelector('#gallery-next').click(); assert.match(d.querySelector('#gallery-photo').src, /gym.jpg$/);
  dialog.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
  assert.match(d.querySelector('#gallery-photo').src, /club.jpg$/);
  d.querySelector('#gallery-previous').click(); assert.match(d.querySelector('#gallery-photo').src, /gym.jpg$/);
  d.querySelector('.dialog-close').click(); assert.equal(dialog.open, false);
  assert.equal(d.activeElement, links[0]); assert.equal(d.body.classList.contains('modal-open'), false);
  w.happyDOM.abort();
});

test('address copy reports success and failure without claiming a write that failed', async () => {
  const w = setup(), d = w.document;
  const copy = d.querySelector('#copy-address');
  assert.equal(copy.hidden, false);
  let value;
  w.navigator.clipboard.writeText = async text => { value = text; };
  copy.click(); await new Promise(resolve => setTimeout(resolve, 0));
  assert.match(value, /Starowiejska 2n/); assert.match(d.querySelector('#copy-status').textContent, /skopiowany/);
  w.navigator.clipboard.writeText = async () => { throw new Error('Permission denied'); };
  copy.click(); await new Promise(resolve => setTimeout(resolve, 0));
  assert.match(d.querySelector('#copy-status').textContent, /Nie udało/);
  w.happyDOM.abort();
});

test('without JavaScript core content, full card guide, navigation and image links remain available', () => {
  const w = new Window(); w.document.write(html); const d = w.document;
  assert.equal(d.querySelector('#navigation').hidden, false);
  assert.equal([...d.querySelectorAll('.access-step')].filter(e => !e.hidden).length, 4);
  assert.equal(d.querySelectorAll('.prices article').length, 3);
  assert.ok(d.querySelector('.calculator').hidden);
  assert.equal(d.querySelectorAll('.faq details').length, 6);
  assert.ok(d.querySelector('[data-gallery]').getAttribute('href').endsWith('.jpg'));
  w.happyDOM.abort();
});

test('copy action stays unavailable in an insecure context', () => {
  const w = setup(false);
  assert.equal(w.document.querySelector('#copy-address').hidden, true);
  w.happyDOM.abort();
});

test('both pages have unique IDs, valid local references and no corrupted Polish text', () => {
  for (const source of [html, report]) {
    const w = new Window(); w.document.write(source); const d = w.document;
    const ids = [...d.querySelectorAll('[id]')].map(e => e.id); assert.equal(new Set(ids).size, ids.length);
    assert.equal(d.documentElement.lang, 'pl'); assert.equal(d.querySelectorAll('h1').length, 1);
    assert.doesNotMatch(source, /\uFFFD|[\p{L}][?][\p{L}]/u);
    for (const a of d.querySelectorAll('a[href^="#"]')) assert.ok(d.getElementById(a.hash.slice(1)), a.href);
    for (const el of d.querySelectorAll('[src],link[href],a[href]')) {
      const ref = el.getAttribute('src') || el.getAttribute('href');
      if (ref && !/^(https?:|tel:|mailto:|#)/.test(ref)) assert.ok(existsSync(new URL('../' + ref, import.meta.url)), ref);
      if (el.tagName === 'A' && el.target === '_blank') assert.match(el.rel, /noopener/);
    }
    w.happyDOM.abort();
  }
  assert.match(html, /Godziny klubu: 5:00–24:00/); assert.match(report, /ELITE Fitness/);
  assert.doesNotMatch(html, /24\/7/);
});

test('PL, EN and UK pages are complete generated translations with working no-JS language links', () => {
  const generated = generatePages(html);
  for (const [file, source] of Object.entries(generated)) {
    assert.equal(readFileSync(new URL('../' + file, import.meta.url), 'utf8').replace(/\r\n/g, '\n'), source);
    const w = new Window(); w.document.write(source); const d = w.document;
    const language = file === 'index.html' ? 'pl' : file.slice(0, 2);
    assert.equal(d.documentElement.lang, language);
    assert.equal(d.querySelectorAll('link[rel=alternate]').length, 3);
    assert.equal(d.querySelectorAll('.language-options a[aria-current=page]').length, 1);
    assert.equal(d.querySelector('.language-options a[aria-current=page]').dataset.language, language);
    assert.equal(d.querySelector('.current-language').textContent, language === 'uk' ? 'UA' : language.toUpperCase());
    for (const a of d.querySelectorAll('[data-language]')) assert.ok(existsSync(new URL('../' + a.getAttribute('href'), import.meta.url)));
    for (const a of d.querySelectorAll('a[href^="tel:"]')) {
      assert.match(a.getAttribute('href'), /^tel:\+48/);
      if (/\d(?:[\s()-]*\d){6,}/.test(a.textContent)) assert.match(a.textContent, /\+48/);
    }
    assert.ok(d.querySelector('.brand-mark img[src="assets/facebook-profile.jpg"]'));
    assert.equal(d.querySelectorAll('.team-card').length, 4);
    const ids = [...d.querySelectorAll('[id]')].map(e => e.id); assert.equal(new Set(ids).size, ids.length);
    for (const a of d.querySelectorAll('a[href^="#"]')) assert.ok(d.getElementById(a.hash.slice(1)), a.href);
    assert.doesNotMatch(source, /\uFFFD/);
    w.happyDOM.abort();
  }
});

test('missing translations fail instead of silently leaving Polish visitor text', () => {
  assert.throws(() => generatePages(html.replace('Twoja przestrzeń.', 'NOWY NIEPRZETŁUMACZONY TEKST')), /Missing translations/);
});

test('all languages retain exact original class names, days and times', () => {
  const expected = [
    ['mon', ['18:00', 'Cardio + ABT'], ['19:00', 'Fitness Light']],
    ['tue', ['18:00', 'BPU'], ['19:00', 'Fitness Light']],
    ['wed', ['18:00', 'Trening obwodowy'], ['19:00', 'Fitness Light']],
    ['thu', ['18:00', 'Interwał'], ['19:00', 'Fitness Light']],
    ['fri', ['18:00', 'FBW'], ['19:00', 'Pilates basic']],
  ];
  for (const language of ['pl', 'en', 'uk']) {
    const w = setup(true, language), d = w.document;
    const actual = [...d.querySelectorAll('[data-schedule-day]')].map(group => [group.dataset.scheduleDay, ...[...group.querySelectorAll('li')].map(li => [li.querySelector('time').textContent, li.querySelector('span').textContent])]);
    assert.deepEqual(actual, expected);
    assert.equal(d.querySelectorAll('.schedule-day').length, 5);
    const buttons = d.querySelectorAll('[data-day]');
    buttons[3].click();
    assert.equal([...d.querySelectorAll('.schedule-day')].filter(el => !el.hidden).length, 1);
    assert.equal(d.querySelector('.schedule-day:not([hidden])').dataset.scheduleDay, 'wed');
    assert.equal(d.querySelectorAll('[data-day][aria-pressed=true]').length, 1);
    buttons[0].click(); assert.equal([...d.querySelectorAll('.schedule-day')].filter(el => !el.hidden).length, 5);
    w.happyDOM.abort();
  }
});

test('dynamic calculator and card instructions use the selected language', () => {
  for (const language of ['en', 'uk']) {
    const w = setup(true, language), d = w.document;
    assert.equal(d.querySelector('#best-plan').textContent, ui[language].plans.eight);
    d.querySelector('#visits').value = 9; d.querySelector('#visits').dispatchEvent(new w.Event('input'));
    assert.equal(d.querySelector('#best-plan').textContent, ui[language].plans.open);
    assert.match(d.querySelector('#best-total').textContent, /175/);
    d.querySelector('#show-all-steps').click();
    assert.equal(d.querySelector('#step-progress').textContent, ui[language].all);
    assert.equal(d.querySelector('#show-all-steps').textContent, ui[language].collapse);
    d.querySelector('#show-all-steps').click(); d.querySelector('#next-step').click();
    assert.match(d.querySelector('#step-progress').textContent, language === 'en' ? /Step 2 of 4/ : /Крок 2 із 4/);
    w.happyDOM.abort();
  }
});

test('language switch preserves the section and closes by Escape', () => {
  const w = setup(), d = w.document;
  w.location.hash = '#grafik';
  const picker = d.querySelector('.language-picker'); picker.open = true;
  const link = picker.querySelector('[data-language=en]'); link.click();
  assert.equal(link.hash, '#grafik');
  picker.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  assert.equal(picker.open, false); assert.equal(d.activeElement, picker.querySelector('summary'));
  w.happyDOM.abort();
});

test('social profiles stay direct links and conflicting hours do not become 24-hour promises', () => {
  for (const file of ['index.html', 'en.html', 'uk.html']) {
    const w = new Window(); w.document.write(readFileSync(new URL('../' + file, import.meta.url), 'utf8'));
    const d = w.document;
    assert.match(d.querySelector('.quick-info strong').textContent, /5:00–24:00/);
    assert.doesNotMatch(d.body.textContent, /24\/7/);
    assert.equal(d.querySelector('#godziny-zrodla').open, true);
    assert.match(d.querySelector('#godziny-zrodla').textContent, /6:00–23:00/);
    for (const profile of ['https://www.instagram.com/foxigym/', 'https://www.facebook.com/Foxigym/']) {
      assert.ok([...d.querySelectorAll('.site-header .social-icon')].some(a => a.href === profile));
    }
    assert.equal(d.querySelectorAll('iframe').length, 0);
    assert.equal(d.querySelectorAll('script[src^="https:"]').length, 0);
    w.happyDOM.abort();
  }
});

test('social media are icon-only in the navigation and footer, without social cards', () => {
  for (const file of ['index.html', 'en.html', 'uk.html']) {
    const w = new Window(); w.document.write(readFileSync(new URL('../' + file, import.meta.url), 'utf8'));
    const d = w.document;
    assert.equal(d.querySelectorAll('.social-icon').length, 4);
    for (const place of ['.site-header', 'footer']) {
      const icons = [...d.querySelectorAll(`${place} .social-icon`)];
      assert.equal(icons.length, 2);
      for (const a of icons) {
        assert.equal(a.target, '_blank'); assert.match(a.rel, /noopener/);
        assert.ok(a.querySelector('img[alt=""]'));
        assert.ok(a.querySelector('.sr-only').textContent.trim());
        assert.equal(a.querySelectorAll('strong,small').length, 0);
        assert.ok([...a.querySelectorAll('span')].every(span => span.classList.contains('sr-only')));
      }
    }
    assert.equal(d.querySelectorAll('.social-links,.social-link,.facebook-card,.instagram-card,.club-updates').length, 0);
    assert.ok(d.querySelector('#grafik')); assert.ok(d.querySelector('#kadra')); assert.ok(d.querySelector('#wejscie'));
    w.happyDOM.abort();
  }
});

test('brand button colour combinations maintain readable text contrast', () => {
  const css = readFileSync(new URL('../style.css', import.meta.url), 'utf8');
  const accent = css.match(/--accent:\s*(#[a-f0-9]{6})/i)[1];
  const dark = css.match(/--accent-dark:\s*(#[a-f0-9]{6})/i)[1];
  const luminance = hex => {
    const rgb = hex.replace('#','').match(/../g).map(x => parseInt(x,16)/255).map(x => x <= .04045 ? x/12.92 : ((x+.055)/1.055)**2.4);
    return rgb[0]*.2126 + rgb[1]*.7152 + rgb[2]*.0722;
  };
  const contrast = (a,b) => (Math.max(luminance(a),luminance(b))+.05)/(Math.min(luminance(a),luminance(b))+.05);
  assert.ok(contrast(accent,'#051408') >= 4.5);
  assert.ok(contrast(dark,'#ffffff') >= 4.5);
  assert.doesNotMatch(css, /#d7fa51|#d9fa49|#f9a34b|#d82b7b|#6b4ed7/i);
});

test('workout count uses correct singular and plural labels in every language', () => {
  const cases = {
    pl: [[1,'trening w miesiącu'],[2,'treningi w miesiącu'],[5,'treningów w miesiącu'],[12,'treningów w miesiącu'],[21,'treningów w miesiącu'],[22,'treningi w miesiącu'],[24,'treningi w miesiącu']],
    en: [[1,'workout this month'],[2,'workouts this month'],[12,'workouts this month']],
    uk: [[1,'тренування на місяць'],[2,'тренування на місяць'],[5,'тренувань на місяць'],[11,'тренувань на місяць'],[21,'тренування на місяць'],[22,'тренування на місяць']],
  };
  for (const [language, values] of Object.entries(cases)) {
    const w = setup(true, language), d = w.document;
    for (const [count, expected] of values) {
      const slider = d.querySelector('#visits'); slider.value = count; slider.dispatchEvent(new w.Event('input'));
      assert.equal(d.querySelector('#visit-unit').textContent, expected);
      assert.equal(slider.getAttribute('aria-valuetext'), `${count} ${expected}`);
    }
    w.happyDOM.abort();
  }
});

test('Escape closes the language popup before the menu and menu closure resets the popup', () => {
  const w = setup(), d = w.document;
  const menu = d.querySelector('.menu-toggle'), picker = d.querySelector('.language-picker');
  menu.click(); picker.open = true;
  picker.querySelector('summary').dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  assert.equal(picker.open, false); assert.equal(menu.getAttribute('aria-expanded'), 'true');
  picker.querySelector('summary').dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  assert.equal(menu.getAttribute('aria-expanded'), 'false'); assert.equal(d.activeElement, menu);
  menu.click(); picker.open = true; menu.click(); assert.equal(picker.open, false);
  w.happyDOM.abort();
});

test('fitness call to action opens the readable local timetable while keeping the original source', () => {
  for (const language of ['pl','en','uk']) {
    const w = setup(true, language), d = w.document;
    const link = d.querySelector('#fitness .button');
    assert.equal(link.getAttribute('href'), '#grafik'); assert.equal(link.getAttribute('target'), null);
    assert.ok(d.querySelector('#grafik a[href="https://foxigym.pl/harmonogram-fitness/"]'));
    assert.ok(d.querySelector('#grafik a[href="assets/schedule-source.jpg"]'));
    w.happyDOM.abort();
  }
});

test('navigation follows document order in every language', () => {
  for (const language of ['pl','en','uk']) {
    const w = setup(true, language), d = w.document;
    const ids = [...d.querySelectorAll('main [id]')].map(e => e.id);
    const positions = [...d.querySelectorAll('#navigation a')].map(a => ids.indexOf(a.hash.slice(1)));
    assert.ok(positions.every((n,i) => n >= 0 && (i === 0 || n > positions[i-1])));
    w.happyDOM.abort();
  }
});

test('printing reveals the full timetable and restores the selected day afterwards', () => {
  const w = setup(), d = w.document;
  const visible = () => [...d.querySelectorAll('.schedule-day')].filter(e => !e.hidden);
  d.querySelector('[data-day="wed"]').click(); assert.equal(visible().length, 1);
  w.dispatchEvent(new w.Event('beforeprint')); assert.equal(visible().length, 5);
  assert.equal(d.querySelector('.schedule-grid').classList.contains('single-day'), false);
  w.dispatchEvent(new w.Event('afterprint')); assert.equal(visible().length, 1);
  assert.equal(visible()[0].dataset.scheduleDay, 'wed');
  w.happyDOM.abort();
});

test('current navigation follows scroll in both directions, clears at the hero and reaches the footer', () => {
  for (const language of ['pl', 'en', 'uk']) {
    let scroll = 0, headerBottom = 80, frame;
    const ids = ['oferta', 'karnety', 'wejscie', 'grafik', 'kadra', 'kontakt'];
    const w = setup(true, language, window => {
      window.requestAnimationFrame = callback => { frame = callback; return 1; };
      window.document.querySelector('.site-header').getBoundingClientRect = () => ({ bottom: headerBottom });
      ids.forEach((id, index) => {
        window.document.getElementById(id).getBoundingClientRect = () => ({ top: 800 + index * 1000 - scroll });
      });
      Object.defineProperty(window.document.documentElement, 'scrollHeight', { get: () => 6500 });
      Object.defineProperty(window, 'innerHeight', { value: 900 });
      Object.defineProperty(window, 'scrollY', { get: () => scroll });
    });
    const current = () => w.document.querySelector('#navigation [aria-current]')?.hash ?? null;
    const move = (position, event = 'scroll') => {
      scroll = position;
      w.dispatchEvent(new w.Event(event));
      assert.equal(typeof frame, 'function');
      const callback = frame; frame = null; callback();
    };
    assert.equal(current(), null);
    move(720); assert.equal(current(), '#oferta');
    move(2720); assert.equal(current(), '#wejscie');
    move(2200); assert.equal(current(), '#karnety');
    move(0); assert.equal(current(), null);
    move(5600); assert.equal(current(), '#kontakt');
    move(4700); assert.equal(current(), '#kadra');
    move(650); assert.equal(current(), null);
    headerBottom = 150;
    move(650, 'resize'); assert.equal(current(), '#oferta');
    assert.equal(w.document.querySelectorAll('#navigation [aria-current]').length, 1);
    w.happyDOM.abort();
  }
});
