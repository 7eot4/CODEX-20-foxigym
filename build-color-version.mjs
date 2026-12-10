import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { Window } from 'happy-dom';
import { generatePages } from './build-languages.mjs';

// Original project palette, recorded in the first commit c0f15c6.
const colors = {
  '#090b0a': '#171918', '#151917': '#222522', '#31b546': '#d9fa49',
  '#43c757': '#edff9a', '#1e6d2c': '#526e2a', '#f5f6f5': '#f4f5ed',
  '#adb5af': '#b9beb6', '#2b322e': '#3b4039', '#f1f3f2': '#eef1e8',
  '#141a16': '#171918', '#051408': '#171918', '#000': '#171918',
  '#69d27a': '#d9fa49', '#5ac96c': '#d9fa49', '#64cb76': '#d9fa49',
  '#31b54612': '#d9fa4912', '#31b54614': '#d9fa4914', '#31b5460c': '#d9fa490c',
  '#151b17': '#222522', '#151d18': '#222522', '#0c120e': '#1c2119',
  '#0c110e': '#1c2119', '#101813': '#1c2119', '#1a251e': '#26321f',
};

export function generateColorVersion(source, css) {
  const pages = generatePages(source), output = {};
  const logo = readFileSync(new URL('./assets/facebook-profile.jpg', import.meta.url)).toString('base64');
  // Map the original green to lime; equal RGB channels (white lettering) stay equal.
  output['logo-lime.svg'] = `<svg xmlns="http://www.w3.org/2000/svg" width="720" height="900" viewBox="0 0 720 900"><defs><filter id="lime" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="-.272727 1.272727 0 0 0 -.522727 1.522727 0 0 0 -.022727 .022727 1 0 0 0 1.7 0 0 -.08"/></filter></defs><image width="720" height="900" href="data:image/jpeg;base64,${logo}" filter="url(#lime)"/></svg>\n`;
  output['favicon-lime.svg'] = readFileSync(new URL('./assets/favicon-person.svg', import.meta.url), 'utf8')
    .replace('0 0 0 0 .192 0 0 0 0 .710 0 0 0 0 .275', '0 0 0 0 .85098 0 0 0 0 .980392 0 0 0 0 .286275');
  for (const [file, html] of Object.entries(pages)) {
    const w = new Window(), d = w.document; d.write(html);
    for (const node of d.querySelectorAll('[src],[href]')) {
      for (const attr of ['src', 'href']) {
        const value = node.getAttribute(attr);
        if (value && (value.startsWith('assets/') || ['app.js', 'raport.html'].includes(value))) node.setAttribute(attr, '../' + value);
      }
    }
    d.querySelectorAll('.brand-mark img,.original-brand img').forEach(img => { img.src = 'logo-lime.svg'; });
    d.querySelector('link[rel="icon"]').href = 'favicon-lime.svg';
    d.querySelector('link[rel="canonical"]').href = 'https://7eot4.github.io/CODEX-20-foxigym/wersja-pierwotna/' + file;
    d.querySelectorAll('link[rel="alternate"]').forEach(link => {
      link.href = 'https://7eot4.github.io/CODEX-20-foxigym/wersja-pierwotna/' + { pl: 'index.html', en: 'en.html', uk: 'uk.html' }[link.hreflang];
    });
    const back = d.createElement('a'); back.href = '../' + file;
    back.textContent = { pl: 'Wersja w obecnych kolorach', en: 'Current colour version', uk: 'Версія в поточних кольорах' }[d.documentElement.lang];
    d.querySelector('footer>div:not(.social-icons)').append(back);
    output[file] = '<!doctype html>\n' + d.documentElement.outerHTML + '\n';
    w.happyDOM.abort();
  }
  output['style.css'] = css.replace("url('fonts.css')", "url('../fonts.css')")
    .replace(/#[0-9a-fA-F]{3,8}\b/g, hex => colors[hex.toLowerCase()] || hex)
    .replace('/* Green, white and black: the club\'s Facebook logo is the colour reference. */', '/* Separate scrolling preview using the first project palette. */');
  return output;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  mkdirSync('wersja-pierwotna', { recursive: true });
  const output = generateColorVersion(readFileSync('index.html', 'utf8'), readFileSync('style.css', 'utf8'));
  for (const [file, body] of Object.entries(output)) writeFileSync('wersja-pierwotna/' + file, body);
  console.log('Original colour scrolling version: PL / EN / UK generated.');
}
