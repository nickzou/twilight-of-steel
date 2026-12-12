// On narrow screens (style.css) the header's menu folds behind its Menu
// button and drops down over the page. Escape or a click outside the header
// closes it again, as does widening the window past the fold.

for (const header of document.querySelectorAll<HTMLElement>(
  ".wp-block-twilight-site-header",
)) {
  const toggle = header.querySelector<HTMLButtonElement>(
    ".site-header__toggle",
  );
  if (!toggle) continue;

  const setOpen = (open: boolean) => {
    header.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
  };

  header.classList.add("is-collapsible");
  toggle.hidden = false;
  toggle.addEventListener("click", () =>
    setOpen(toggle.getAttribute("aria-expanded") !== "true"),
  );
  header.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && header.classList.contains("is-open")) {
      setOpen(false);
      toggle.focus();
    }
  });
  document.addEventListener("click", (event) => {
    if (!header.contains(event.target as Node)) setOpen(false);
  });
  matchMedia("(width > 1080px)").addEventListener("change", (wide) => {
    if (wide.matches) setOpen(false);
  });
}
