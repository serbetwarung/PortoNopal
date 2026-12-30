// English / Indonesian switch, shared by every page.
// Indonesian text sits in data-id attributes; other attributes use data-id-alt, data-id-aria-label and data-id-href.
{
const store = { get(k) { try { return localStorage[k]; } catch { return null; } }, set(k, v) { try { localStorage[k] = v; } catch {} } };
const asked = new URLSearchParams(location.search).get('lang'), ok = l => l === 'id' || l === 'en';
let lang = [asked, store.get('lang'), (navigator.language || '').startsWith('id') ? 'id' : 'en'].find(ok);
if (ok(asked)) store.set('lang', asked);
const t = (en, id) => lang === 'id' ? id : en;
const english = new Map(), button = document.querySelector('#lang');
function translate() {
  document.documentElement.lang = lang;
  for (const [attr, target] of [['data-id', null], ['data-id-alt', 'alt'], ['data-id-aria-label', 'aria-label'], ['data-id-href', 'href']])
    for (const e of document.querySelectorAll(`[${attr}]`)) {
      const key = english.get(e) || english.set(e, {}).get(e);
      key[attr] ??= target ? e.getAttribute(target) : e.textContent;
      const v = t(key[attr], e.getAttribute(attr));
      if (target) e.setAttribute(target, v); else e.textContent = v;
    }
  if (!button) return;
  button.textContent = t('Indonesia', 'English'); button.lang = t('id', 'en');
  button.setAttribute('aria-label', t('Ganti ke bahasa Indonesia', 'Switch to English'));
}
if (button) button.onclick = () => { lang = t('id', 'en'); store.set('lang', lang); translate(); window.dispatchEvent(new Event('lang')); };
translate();
window.i18n = { t, store, get lang() { return lang; } };
}
