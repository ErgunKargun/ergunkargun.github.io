import { announce, closest, crossFade, storage } from './shared.ts';

/**
 * Switches language without loading a new page.
 *
 * Every language is a complete page of its own (/en/, /tr/) and the switcher consists of
 * ordinary links between them. This script follows such a link in place: it fetches the
 * other page, exchanges the content, and keeps the reader at the same point in the same
 * section. If anything goes wrong, the browser simply follows the link.
 */

const pages = new Map<string, Promise<string>>();

function load(url: string) {
  let page = pages.get(url);
  if (!page) {
    page = fetch(url).then((response) => {
      if (!response.ok) throw new Error(`${url}: ${response.status}`);
      return response.text();
    });
    page.catch(() => pages.delete(url));
    pages.set(url, page);
  }
  return page;
}

/** The section under the header, and how far the reader has got through it. */
function readPosition() {
  const line = document.querySelector('header')?.offsetHeight ?? 0;
  const sections = [...document.querySelectorAll('main section[id]')];
  const section = sections.findLast((item) => item.getBoundingClientRect().top <= line + 1);
  if (!section) return null;
  const { top, height } = section.getBoundingClientRect();
  return { id: section.id, line, progress: (line - top) / height };
}

function restorePosition(position: ReturnType<typeof readPosition>) {
  const section = position && document.getElementById(position.id);
  if (!section) return;
  const { top, height } = section.getBoundingClientRect();
  scrollBy({ top: top + height * position.progress - position.line, behavior: 'instant' });
}

function exchange(html: string) {
  const next = new DOMParser().parseFromString(html, 'text/html');
  const position = readPosition();
  const root = document.documentElement;

  root.lang = next.documentElement.lang;
  // The hero drawing has already settled; it should not start over.
  root.dataset.settled = '';
  for (const element of document.head.querySelectorAll('[data-page]')) element.remove();
  document.head.append(...next.head.querySelectorAll('[data-page]'));
  document.getElementById('page')?.replaceWith(next.getElementById('page')!);

  restorePosition(position);
}

/** @param onExchange Called after the content was replaced, to set up the new elements. */
export function watchLanguage(onExchange: () => void) {
  // Fetch early, so the switch itself is instant.
  for (const type of ['pointerover', 'focusin'] as const) {
    document.addEventListener(type, (event) => {
      const link = closest<HTMLAnchorElement>(event, 'a[data-language]:not([aria-current])');
      if (link) load(link.href).catch(() => {});
    });
  }

  document.addEventListener('click', async (event) => {
    const link = closest<HTMLAnchorElement>(event, 'a[data-language]');
    const newTab = event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;
    if (!link || newTab) return;

    event.preventDefault();
    const language = link.dataset.language!;
    storage.set('language', language);
    if (link.hasAttribute('aria-current')) return;

    const address = link.href + location.hash;
    try {
      const html = await load(link.href);
      await crossFade(() => {
        if (document.documentElement.lang === language) return; // a double click
        exchange(html);
        history.replaceState(history.state, '', address);
        onExchange();
        const chosen = document.querySelector<HTMLElement>(`a[data-language="${language}"]`);
        chosen?.focus({ preventScroll: true });
        announce(document.getElementById('page')?.dataset.languageChanged);
      });
    } catch {
      location.assign(address);
    }
  });
}
