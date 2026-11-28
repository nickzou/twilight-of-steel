// Comic reader (inc/comic-reader.php). Wider than a phone, it shows one comic
// page at a time, scaled to fit the screen, and keeps its number in the
// address (#page-3). On phones, where panels stack, it steps aside and the
// pages scroll.
document.addEventListener("alpine:init", () => {
  // Phones: WordPress's mobile breakpoint, where comic pages stack their panels.
  const wide = window.matchMedia("(width > 480px)");

  Alpine.data("comicReader", () => ({
    pages: [],
    current: 0,
    paged: false,
    swipe: null,

    get hasPrevious() {
      return this.current > 0 || Boolean(this.$root.dataset.previous);
    },

    get hasNext() {
      return (
        this.current < this.pages.length - 1 || Boolean(this.$root.dataset.next)
      );
    },

    init() {
      this.pages = [
        ...this.$root.querySelectorAll(".wp-block-twilight-comic-page"),
      ];
      this.current = this.pageFromHash();

      const layout = () => {
        this.paged = wide.matches;
        this.show();
      };
      wide.addEventListener("change", layout);
      window.addEventListener("resize", () => this.fit(), { passive: true });
      window.addEventListener("hashchange", () => {
        this.current = this.pageFromHash();
        this.show();
        this.scrollToPage();
      });
      layout();
      if (this.paged && location.hash) this.scrollToPage();
    },

    // #page-3, or #page-last (from the next chapter's "Previous").
    pageFromHash() {
      if (location.hash === "#page-last") return this.pages.length - 1;
      const number = Number(location.hash.match(/^#page-(\d+)$/)?.[1]);
      return number >= 1 ? Math.min(number, this.pages.length) - 1 : 0;
    },

    show() {
      this.pages.forEach((page, index) => {
        page.classList.toggle("is-current", index === this.current);
      });
      if (!this.paged) {
        for (const page of this.pages) page.style.maxWidth = "";
        return;
      }

      // Load the next page's artwork now, not when it's shown.
      for (const img of this.pages[this.current + 1]?.querySelectorAll("img") ??
        []) {
        img.loading = "eager";
      }

      const hash = `#page-${this.current + 1}`;
      if (location.hash !== hash && (location.hash || this.current > 0)) {
        history.replaceState(null, "", hash);
      }
      this.$nextTick(() => this.fit());
    },

    // Narrow the page until it fits the screen above the controls. Panels
    // keep their shape, so a page's height follows its width.
    fit() {
      const page = this.pages[this.current];
      if (!this.paged || !page) return;
      const controls = this.$root.querySelector(".comic-reader__controls");
      const adminBar = document.getElementById("wpadminbar")?.offsetHeight ?? 0;
      const available =
        window.innerHeight - adminBar - (controls?.offsetHeight ?? 0) - 32;
      page.style.maxWidth = "";
      // Twice: the gaps between panels don't scale, so one pass lands close
      // and the second corrects.
      for (let pass = 0; pass < 2; pass++) {
        if (page.offsetHeight <= available) break;
        page.style.maxWidth = `${Math.floor((page.offsetWidth * available) / page.offsetHeight)}px`;
      }
    },

    // Bring the page to the top of the screen, leaving the 16px margin fit()
    // allows for.
    scrollToPage() {
      const page = this.pages[this.current];
      if (!page) return;
      const adminBar = document.getElementById("wpadminbar")?.offsetHeight ?? 0;
      const top =
        page.getBoundingClientRect().top + window.scrollY - adminBar - 16;
      window.scrollTo({ top, behavior: "instant" });
    },

    go(index) {
      this.current = index;
      this.show();
      this.scrollToPage();
    },

    previous() {
      if (this.current > 0) this.go(this.current - 1);
      else if (this.$root.dataset.previous)
        location.assign(this.$root.dataset.previous);
    },

    next() {
      if (this.current < this.pages.length - 1) this.go(this.current + 1);
      else if (this.$root.dataset.next)
        location.assign(this.$root.dataset.next);
    },

    key(event) {
      if (!this.paged || event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.target.closest("input, textarea, select, [contenteditable]"))
        return;
      if (event.key === "ArrowRight") {
        event.preventDefault();
        this.next();
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        this.previous();
      }
    },

    // A tap on the left third goes back; anywhere else on the page, forward.
    tap(event) {
      if (!this.paged || event.target.closest("a, button")) return;
      if (this.swipe?.moved) return;
      const page = this.pages[this.current].getBoundingClientRect();
      if (event.clientX < page.left + page.width / 3) this.previous();
      else this.next();
    },

    swipeStart(event) {
      this.swipe = { x: event.clientX, y: event.clientY, moved: false };
    },

    // A mostly sideways swipe of 50px or more turns the page.
    swipeEnd(event) {
      if (!this.paged || !this.swipe) return;
      const dx = event.clientX - this.swipe.x;
      const dy = event.clientY - this.swipe.y;
      if (Math.abs(dx) >= 50 && Math.abs(dx) > Math.abs(dy) * 1.5) {
        this.swipe.moved = true;
        if (dx < 0) this.next();
        else this.previous();
      }
    },
  }));
});
