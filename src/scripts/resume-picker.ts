import { closest } from './shared.ts';

/** Shows the resume files of the chosen language. The language of the site stays as it is. */
export function watchResumePicker() {
  document.addEventListener('change', (event) => {
    const input = closest<HTMLInputElement>(event, '[data-edition-picker] input');
    if (!input) return;
    for (const element of document.querySelectorAll<HTMLElement>('[data-edition]')) {
      element.hidden = element.dataset.edition !== input.value;
    }
  });
}
