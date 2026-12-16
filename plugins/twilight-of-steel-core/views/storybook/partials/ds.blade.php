{{-- Layout for the design system stories (stories/design-system/): each atom in a cell, named in a label beneath it. --}}
<style>
  .ds-story {
    display: grid;
    gap: var(--wp--preset--spacing--8);
    padding: var(--wp--preset--spacing--6);
    color: var(--wp--preset--color--ink);
    background: var(--wp--preset--color--bg-100);
    font: 400 var(--wp--preset--font-size--body) / 1.5 var(--wp--preset--font-family--display);
  }
  .ds-story h2 {
    margin: 0 0 var(--wp--preset--spacing--3);
    padding-block-end: var(--wp--preset--spacing--2);
    border-block-end: 1px solid var(--wp--preset--color--line);
    font: 600 var(--wp--preset--font-size--data) / 1.125rem var(--wp--preset--font-family--display);
    letter-spacing: 0.14em;
    text-transform: uppercase;
  }
  .ds-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(var(--ds-cell, 12rem), 1fr));
    gap: var(--wp--preset--spacing--6) var(--wp--preset--spacing--4);
    align-items: start;
  }
  .ds-atom {
    display: grid;
    gap: var(--wp--preset--spacing--2);
    justify-items: start;
    margin: 0;
  }
  .ds-atom > figcaption,
  .ds-name {
    color: var(--wp--preset--color--ink-muted);
    font: 500 var(--wp--preset--font-size--label) / 1rem var(--wp--preset--font-family--mono);
    letter-spacing: 0.12em;
    text-transform: uppercase;
  }
  .ds-atom > figcaption code {
    font: inherit;
    letter-spacing: normal;
    text-transform: none;
  }
</style>
