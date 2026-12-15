<?php

// The comic reader on chapter pages. A chapter's content is a run of Comic
// page blocks (from the core plugin). Wider than a phone, the reader shows
// one page at a time, fitted to the screen, turned with the buttons, the
// arrow keys, a tap on either side or a swipe (assets/js/comic-reader.js);
// each page has its own address, #page-3. On phones the pages scroll as a
// strip, the panels stacked. Without JavaScript every page is shown in turn.
// Links to the previous and next chapters follow.

add_filter('render_block_core/post-content', function (string $content): string {
    if (!is_singular('comic_chapter')) {
        return $content;
    }

    // Number the pages, so #page-3 reaches the third with or without the reader.
    $html = new WP_HTML_Tag_Processor($content);
    $pages = 0;
    while ($html->next_tag(['class_name' => 'wp-block-twilight-comic-page'])) {
        $html->set_attribute('id', 'page-' . ++$pages);
    }
    $content = $html->get_updated_html();

    [$previous, $next] = function_exists('twilight_chapter_neighbours')
        ? twilight_chapter_neighbours(get_post())
        : [null, null];

    if ($pages > 0) {
        wp_enqueue_script(
            'twilight-of-steel-comic-reader',
            get_theme_file_uri('assets/js/comic-reader.js'),
            [],
            twilight_asset_version('assets/js/comic-reader.js'),
            ['strategy' => 'defer']
        );
        wp_enqueue_script('alpinejs');

        // Turning back from page 1 opens the previous chapter at its last page.
        $content = sprintf(
            '<div class="comic-reader" x-data="comicReader" data-previous="%s" data-next="%s" :class="paged && \'is-paged\'" @keydown.window="key($event)">
              <div class="comic-reader__pages" @click="tap($event)" @pointerdown="swipeStart($event)" @pointerup="swipeEnd($event)" @dragstart.prevent>%s</div>
              <div class="comic-reader__controls" x-show="paged" x-cloak>
                <button type="button" class="orb-btn orb-btn-sm" @click="previous()" :disabled="!hasPrevious"><span class="orb-btn-face">%s<span>%s</span></span></button>
                <span class="comic-reader__count" aria-live="polite" x-text="`%s`"></span>
                <button type="button" class="orb-btn orb-btn-sm" @click="next()" :disabled="!hasNext"><span class="orb-btn-face"><span>%s</span>%s</span></button>
              </div>
            </div>',
            esc_url($previous ? get_permalink($previous) . '#page-last' : ''),
            esc_url($next ? get_permalink($next) : ''),
            $content,
            twilight_theme_icon('chevron-left'),
            esc_html__('Previous', 'twilight-of-steel'),
            /* translators: 1: current page number, 2: number of pages. Kept as JavaScript template placeholders. */
            esc_attr(sprintf(__('Page %1$s of %2$s', 'twilight-of-steel'), '${current + 1}', '${pages.length}')),
            esc_html__('Next', 'twilight-of-steel'),
            twilight_theme_icon('chevron-right')
        );
    }

    if (!$previous && !$next) {
        return $content;
    }

    $links = '';
    foreach (['previous' => $previous, 'next' => $next] as $rel => $chapter) {
        $links .= $chapter ? sprintf(
            '<a class="comic-chapter-nav__%1$s" href="%2$s" rel="%3$s"><span>%4$s</span> %5$s</a>',
            $rel,
            esc_url(get_permalink($chapter)),
            $rel === 'previous' ? 'prev' : 'next',
            $rel === 'previous' ? esc_html__('Previous chapter', 'twilight-of-steel') : esc_html__('Next chapter', 'twilight-of-steel'),
            esc_html(get_the_title($chapter))
        ) : '<span></span>';
    }

    return $content . sprintf(
        '<nav class="comic-chapter-nav" aria-label="%s">%s</nav>',
        esc_attr__('Chapters', 'twilight-of-steel'),
        $links
    );
});
