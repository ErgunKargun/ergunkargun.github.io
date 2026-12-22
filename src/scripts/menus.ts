import { closest } from './shared.ts';

/**
 * The menus work without this script: the site menu is a native popover, the download
 * menu a <details>. This adds what people expect on top: Escape and a click elsewhere
 * close the download menu, following a link closes either of them, and a download menu
 * that opens below the edge of the screen scrolls into view.
 */
export function watchMenus() {
  const openMenus = () => document.querySelectorAll<HTMLDetailsElement>('details[data-menu][open]');

  document.addEventListener('click', (event) => {
    for (const menu of openMenus()) {
      if (!menu.contains(event.target as Node) || closest(event, '[data-menu] a')) menu.open = false;
    }
    if (closest(event, '#menu a')) document.getElementById('menu')?.hidePopover();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    for (const menu of openMenus()) {
      menu.open = false;
      menu.querySelector('summary')?.focus();
    }
  });

  document.addEventListener('focusout', (event) => {
    for (const menu of openMenus()) {
      if (event.relatedTarget instanceof Node && !menu.contains(event.relatedTarget)) menu.open = false;
    }
  });

  // `toggle` does not bubble, but it can be caught on the way down.
  document.addEventListener(
    'toggle',
    ({ target }) => {
      if (!(target instanceof HTMLElement)) return;
      if (target.matches('details[data-menu][open]')) {
        target.querySelector('ul')?.scrollIntoView({ block: 'nearest' });
      }
      if (target.id === 'menu') {
        const button = document.querySelector<HTMLElement>('[popovertarget="menu"]');
        const label = target.matches(':popover-open') ? button?.dataset.labelClose : button?.dataset.labelOpen;
        button?.setAttribute('aria-label', label ?? '');
      }
    },
    true,
  );
}
