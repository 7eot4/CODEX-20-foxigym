import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { Window } from 'happy-dom';
import { generateColorVersion } from '../build-color-version.mjs';

test('colour preview preserves the complete scrolling site in three languages with independent styling', () => {
  const source = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const output = generateColorVersion(source, readFileSync(new URL('../style.css', import.meta.url), 'utf8'));
  assert.equal(Object.keys(output).length, 6);
  assert.match(output['style.css'], /--accent: #d9fa49/);
  assert.match(output['style.css'], /--bg: #171918/);
  assert.match(output['style.css'], /url\('\.\.\/fonts.css'\)/);
  assert.doesNotMatch(output['style.css'], /#31b546/);
  for (const file of ['index.html', 'en.html', 'uk.html']) {
    const w = new Window(); w.document.write(output[file]); const d = w.document;
    assert.equal(d.querySelectorAll('main>section').length, 10);
    assert.equal(d.querySelectorAll('.team-card').length, 4);
    assert.equal(d.querySelectorAll('[data-schedule-day]').length, 5);
    assert.equal(d.querySelector('link[rel=stylesheet]').getAttribute('href'), 'style.css');
    assert.equal(d.querySelector('.brand-mark img').getAttribute('src'), 'logo-lime.svg');
    assert.equal(d.querySelector('.original-brand img').getAttribute('src'), 'logo-lime.svg');
    assert.equal(d.querySelector('link[rel=icon]').getAttribute('href'), 'favicon-lime.svg');
    for (const node of d.querySelectorAll('[href],[src]')) {
      for (const attr of ['href', 'src']) {
        const ref = node.getAttribute(attr); if (!ref || /^(https?:|tel:|mailto:|data:)/.test(ref)) continue;
        const [path, hash] = ref.split('#');
        if (path.startsWith('../')) assert.ok(existsSync(new URL('../' + path.slice(3), import.meta.url)), ref);
        else if (path) assert.ok(output[path], ref);
        if (hash && !path) assert.ok(d.getElementById(hash), ref);
      }
    }
    assert.ok(d.querySelector('link[rel=canonical]').href.includes('/wersja-pierwotna/'));
    w.happyDOM.abort();
  }
});
