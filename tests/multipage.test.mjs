import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { Window } from 'happy-dom';
import { generateMultiPages } from '../build-multipage.mjs';
import { comparePlans } from '../pricing.mjs';
import { ui } from '../language.mjs';

test('all 30 standalone pages retain only their section, resolve links and initialize their own interactions', () => {
  const pages = generateMultiPages(readFileSync(new URL('../index.html', import.meta.url), 'utf8'));
  assert.equal(Object.keys(pages).length, 30);
  const script = readFileSync(new URL('../app.js', import.meta.url), 'utf8')
    .replace("import { comparePlans } from './pricing.mjs';", 'const comparePlans = window.comparePlans;')
    .replace("import { ui } from './language.mjs';", 'const ui = window.ui;');
  for (const [file, html] of Object.entries(pages)) {
    const w = new Window({ url: 'https://example.com/podstrony/' + file });
    Object.defineProperty(w, 'isSecureContext', { value: true });
    w.document.write(html); const d = w.document;
    assert.equal(d.querySelectorAll('main h1').length, 1, file);
    assert.equal(d.querySelectorAll('main>section[id]').length, file.endsWith('index.html') ? 0 : 1, file);
    assert.equal(d.querySelectorAll('#navigation a').length, 9);
    assert.equal(d.querySelectorAll('#navigation [aria-current=page]').length, file.endsWith('index.html') ? 0 : 1);
    for (const node of d.querySelectorAll('[href],[src]')) {
      for (const attr of ['href', 'src']) {
        const ref = node.getAttribute(attr); if (!ref || /^(https?:|tel:|mailto:|data:)/.test(ref)) continue;
        const [path, hash] = ref.split('#');
        if (path.startsWith('../')) assert.ok(existsSync(new URL('../' + path.slice(3), import.meta.url)), ref);
        else if (path) assert.ok(pages[path], file + ': ' + ref);
        if (hash) {
          const target = new Window(); target.document.write(path && pages[path] ? pages[path] : html);
          assert.ok(target.document.getElementById(hash), file + ': ' + ref); target.happyDOM.abort();
        }
      }
    }
    w.comparePlans = comparePlans; w.ui = ui;
    const dialog = d.querySelector('dialog');
    if (dialog) { dialog.showModal = () => { dialog.open = true; }; dialog.close = () => { dialog.open = false; }; }
    assert.doesNotThrow(() => w.eval(script), file);
    d.querySelector('.menu-toggle').click(); assert.equal(d.querySelector('.menu-toggle').getAttribute('aria-expanded'), 'true');
    if (d.querySelector('#visits')) { d.querySelector('#visits').value = '9'; d.querySelector('#visits').dispatchEvent(new w.Event('input')); assert.ok(d.querySelector('[data-plan=open]').classList.contains('is-recommended')); }
    if (d.querySelector('#next-step')) { d.querySelector('#next-step').click(); assert.equal(d.querySelector('[data-step="1"]').hidden, false); }
    if (d.querySelector('[data-day=mon]')) { d.querySelector('[data-day=mon]').click(); assert.equal(d.querySelectorAll('[data-schedule-day]:not([hidden])').length, 1); }
    if (dialog) { d.querySelector('[data-gallery]').click(); assert.equal(dialog.open, true); }
    for (const link of d.querySelectorAll('[data-language]')) assert.ok(pages[link.getAttribute('href')]);
    w.happyDOM.abort();
  }
});
