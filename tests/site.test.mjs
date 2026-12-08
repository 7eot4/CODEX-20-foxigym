import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { Window } from 'happy-dom';
import { comparePlans } from '../pricing.mjs';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const script = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const report = readFileSync(new URL('../raport.html', import.meta.url), 'utf8');

function setup(secure = true) {
  const window = new Window({ url: 'https://example.com/foxigym/' });
  // Happy DOM does not infer secure-context status from HTTPS.
  Object.defineProperty(window, 'isSecureContext', { value: secure });
  window.document.write(html);
  window.comparePlans = comparePlans;
  const dialog = window.document.querySelector('dialog');
  // Modal rendering and native Escape behavior require a real browser.
  dialog.showModal = () => { dialog.open = true; };
  dialog.close = () => { dialog.open = false; dialog.dispatchEvent(new window.Event('close')); };
  window.eval(script.replace("import { comparePlans } from './pricing.mjs';", 'const comparePlans = window.comparePlans;'));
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
  d.querySelector('#navigation a').click(); assert.equal(menu.getAttribute('aria-expanded'), 'false');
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
  assert.match(html, /Dostęp na kartę 24\/7/); assert.match(report, /ELITE Fitness/);
});
