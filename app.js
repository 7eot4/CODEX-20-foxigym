import { comparePlans } from './pricing.mjs';
import { ui } from './language.mjs';
const language = document.documentElement.lang;
const text = ui[language] || ui.pl;

const languagePicker = document.querySelector('.language-picker');
languagePicker?.querySelectorAll('[data-language]').forEach(link => {
  link.addEventListener('click', () => { link.hash = window.location.hash; });
});
document.addEventListener('click', event => {
  if (languagePicker && !languagePicker.contains(event.target)) languagePicker.open = false;
});
languagePicker?.addEventListener('keydown', event => {
  if (event.key === 'Escape' && languagePicker.open) {
    event.stopPropagation();
    event.preventDefault();
    languagePicker.open = false;
    languagePicker.querySelector('summary').focus();
  }
});

const scheduleToolbar = document.querySelector('.schedule-toolbar');
if (scheduleToolbar) {
  scheduleToolbar.hidden = false;
  const selectDay = button => {
    const day = button.dataset.day;
    scheduleToolbar.querySelectorAll('button').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    document.querySelectorAll('[data-schedule-day]').forEach(group => { group.hidden = day !== 'all' && group.dataset.scheduleDay !== day; });
    document.querySelector('.schedule-grid').classList.toggle('single-day', day !== 'all');
    document.querySelector('#schedule-status').textContent = button.textContent;
  };
  scheduleToolbar.querySelectorAll('[data-day]').forEach(button => button.addEventListener('click', () => selectDay(button)));
  window.addEventListener('beforeprint', () => {
    document.querySelectorAll('[data-schedule-day]').forEach(group => { group.hidden = false; });
    document.querySelector('.schedule-grid').classList.remove('single-day');
  });
  window.addEventListener('afterprint', () => selectDay(scheduleToolbar.querySelector('[aria-pressed="true"]')));
}

const menu = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#navigation');
const header = document.querySelector('.site-header');
menu.hidden = false;
header.classList.add('has-menu');
function closeMenu() {
  menu.setAttribute('aria-expanded', 'false');
  header.classList.remove('menu-open');
  navigation.classList.remove('is-open');
  if (languagePicker) languagePicker.open = false;
}
menu.addEventListener('click', () => {
  const open = menu.getAttribute('aria-expanded') !== 'true';
  if (!open) { closeMenu(); return; }
  menu.setAttribute('aria-expanded', String(open)); navigation.classList.toggle('is-open', open);
  header.classList.toggle('menu-open', open);
});
navigation.addEventListener('click', event => { if (event.target.closest('a')) closeMenu(); });
header.addEventListener('keydown', event => { if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') { closeMenu(); menu.focus(); } });
window.matchMedia('(min-width: 1101px)').addEventListener('change', closeMenu);

const money = amount => new Intl.NumberFormat(text.locale, { style: 'currency', currency: 'PLN', maximumFractionDigits: 2, minimumFractionDigits: 0 }).format(amount);
const visits = document.querySelector('#visits');
const membership = document.querySelector('#new-member');
function updateCalculator() {
  const count = Number(visits.value), result = comparePlans(count, membership.checked);
  document.querySelector('#visit-count').value = count;
  document.querySelector('#visit-unit').textContent = text.visitsUnit(count);
  visits.setAttribute('aria-valuetext', `${count} ${text.visitsUnit(count)}`);
  document.querySelector('#best-plan').textContent = text.plans[result.id];
  document.querySelector('#best-total').textContent = money(result.total);
  document.querySelector('#per-visit').textContent = text.perVisit(money(result.perVisit), count);
  document.querySelectorAll('[data-plan]').forEach(card => card.classList.toggle('is-recommended', card.dataset.plan === result.id));
}
document.querySelector('.calculator').hidden = false;
visits.addEventListener('input', updateCalculator); membership.addEventListener('change', updateCalculator); updateCalculator();

const steps = [...document.querySelectorAll('.access-step')];
const previous = document.querySelector('#previous-step'), next = document.querySelector('#next-step'), showAll = document.querySelector('#show-all-steps');
let currentStep = 0, expanded = false;
function updateSteps() {
  steps.forEach((step, index) => { step.hidden = !expanded && index !== currentStep; });
  previous.disabled = expanded || currentStep === 0; next.disabled = expanded || currentStep === steps.length - 1;
  document.querySelector('#step-progress').textContent = expanded ? text.all : text.step(currentStep + 1, steps.length, steps[currentStep].querySelector('h3').textContent);
  showAll.textContent = expanded ? text.collapse : text.expand;
}
const stepControls = document.querySelector('.step-controls');
document.querySelector('.access-steps').prepend(stepControls);
stepControls.hidden = false;
previous.addEventListener('click', () => { currentStep = Math.max(0, currentStep - 1); updateSteps(); });
next.addEventListener('click', () => { currentStep = Math.min(steps.length - 1, currentStep + 1); updateSteps(); });
showAll.addEventListener('click', () => { expanded = !expanded; updateSteps(); }); updateSteps();
window.addEventListener('beforeprint', () => { steps.forEach(step => { step.hidden = false; }); });
window.addEventListener('afterprint', updateSteps);

const gallery = [...document.querySelectorAll('[data-gallery]')], dialog = document.querySelector('#gallery-dialog');
let imageIndex = 0, opener = null;
function renderImage() {
  const item = gallery[imageIndex];
  document.querySelector('#gallery-photo').src = item.getAttribute('href');
  document.querySelector('#gallery-photo').alt = item.dataset.gallery;
  document.querySelector('#gallery-caption').textContent = item.dataset.gallery;
  document.querySelector('#gallery-counter').textContent = `${imageIndex + 1} / ${gallery.length}`;
}
function changeImage(direction) { imageIndex = (imageIndex + direction + gallery.length) % gallery.length; renderImage(); }
if (typeof dialog.showModal === 'function') {
  gallery.forEach((item, index) => item.addEventListener('click', event => { event.preventDefault(); opener = item; imageIndex = index; renderImage(); dialog.showModal(); document.body.classList.add('modal-open'); }));
  document.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
  document.querySelector('#gallery-previous').addEventListener('click', () => changeImage(-1));
  document.querySelector('#gallery-next').addEventListener('click', () => changeImage(1));
  dialog.addEventListener('keydown', event => { if (event.key === 'ArrowLeft') { event.preventDefault(); changeImage(-1); } if (event.key === 'ArrowRight') { event.preventDefault(); changeImage(1); } });
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => { document.body.classList.remove('modal-open'); opener?.focus(); });
}

const copy = document.querySelector('#copy-address');
if (navigator.clipboard && window.isSecureContext) {
  copy.hidden = false;
  copy.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText('FoxiGym, ul. Starowiejska 2n, 34-730 Mszana Dolna, Galeria Echo Centrum'); document.querySelector('#copy-status').textContent = text.copied; }
    catch { document.querySelector('#copy-status').textContent = text.copyFailed; }
  });
}
const sectionLinks = [...navigation.querySelectorAll('a[href^="#"]')].map(link => ({
  link, target: document.querySelector(link.hash),
})).filter(item => item.target);
function updateCurrentSection() {
  const boundary = header.getBoundingClientRect().bottom + 24;
  let current = null;
  for (const item of sectionLinks) {
    if (item.target.getBoundingClientRect().top <= boundary) current = item.link;
  }
  const pageHeight = document.documentElement.scrollHeight;
  if (pageHeight > window.innerHeight && window.scrollY + window.innerHeight >= pageHeight - 2) {
    current = sectionLinks.at(-1)?.link;
  }
  sectionLinks.forEach(({ link }) => {
    if (link === current) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
let sectionUpdatePending = false;
function scheduleSectionUpdate() {
  if (sectionUpdatePending) return;
  sectionUpdatePending = true;
  window.requestAnimationFrame(() => { sectionUpdatePending = false; updateCurrentSection(); });
}
window.addEventListener('scroll', scheduleSectionUpdate, { passive: true });
window.addEventListener('resize', scheduleSectionUpdate);
window.addEventListener('load', scheduleSectionUpdate);
document.fonts?.ready.then(scheduleSectionUpdate);
updateCurrentSection();
