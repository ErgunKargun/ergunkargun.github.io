/** Marks the navigation link of the section that is being read. */
export function setUpSectionLinks() {
  const links = document.querySelectorAll<HTMLElement>('[data-section-link]');

  // A section counts as being read while it crosses a line a third down the screen.
  const observer = new IntersectionObserver(
    (entries) => {
      for (const { isIntersecting, target } of entries) {
        for (const link of links) {
          if (link.dataset.sectionLink !== target.id) continue;
          if (isIntersecting) link.setAttribute('aria-current', 'true');
          else link.removeAttribute('aria-current');
        }
      }
    },
    { rootMargin: '-33% 0px -66.9% 0px' },
  );

  for (const section of document.querySelectorAll('main section[id]')) observer.observe(section);
}
