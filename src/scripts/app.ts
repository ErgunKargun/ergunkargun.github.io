import { setUpFigure, watchScatterButton } from './figure.ts';
import { watchLanguage } from './language.ts';
import { watchMenus } from './menus.ts';
import { watchResumePicker } from './resume-picker.ts';
import { setUpReveals } from './reveal.ts';
import { setUpSectionLinks } from './sections.ts';
import { watchClicksDuringFade } from './shared.ts';
import { labelThemeButtons, watchTheme } from './theme.ts';

/**
 * The site is complete without JavaScript; these scripts refine it.
 *
 * The "watch" functions listen on the document and are called once. The "set up"
 * functions work on elements of the page, so they run again when a language switch has
 * replaced those elements.
 */

function setUpPage() {
  labelThemeButtons();
  setUpSectionLinks();
  setUpReveals();
  setUpFigure();
  for (const element of document.querySelectorAll('[data-year]')) {
    element.textContent = String(new Date().getFullYear());
  }
}

watchTheme();
watchLanguage(setUpPage);
watchClicksDuringFade();
watchMenus();
watchResumePicker();
watchScatterButton();
setUpPage();
