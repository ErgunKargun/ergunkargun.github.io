import { announce, closest, crossFade, storage } from './shared.ts';

type Theme = 'light' | 'dark';

const systemIsDark = matchMedia('(prefers-color-scheme: dark)');

/** The visitor's own choice if there is one, otherwise the system setting. */
const current = (): Theme =>
  (document.documentElement.dataset.theme as Theme | undefined) ?? (systemIsDark.matches ? 'dark' : 'light');

/** Names the button after what it will do next. */
export function labelThemeButtons() {
  for (const button of document.querySelectorAll<HTMLElement>('[data-theme-toggle]')) {
    const label = current() === 'dark' ? button.dataset.labelLight : button.dataset.labelDark;
    button.setAttribute('aria-label', label ?? '');
    button.title = label ?? '';
  }
}

function apply(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  // Colour of the browser's own interface, on phones.
  const background = getComputedStyle(document.documentElement).backgroundColor;
  for (const meta of document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')) {
    meta.content = background;
  }
  labelThemeButtons();
}

/** Until a theme is chosen, the CSS follows the system setting without any help. */
export function watchTheme() {
  systemIsDark.addEventListener('change', labelThemeButtons);
  document.addEventListener('click', (event) => {
    const button = closest(event, '[data-theme-toggle]');
    if (!button) return;
    void crossFade(() => {
      const theme: Theme = current() === 'dark' ? 'light' : 'dark';
      storage.set('theme', theme);
      apply(theme);
      announce(theme === 'dark' ? button.dataset.doneDark : button.dataset.doneLight);
    });
  });
}
