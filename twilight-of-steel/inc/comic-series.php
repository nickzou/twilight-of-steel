<?php

// Title and volume pages (templates/taxonomy-comic_series.html). A title's
// page lists its volumes, then any chapters filed under the title itself; a
// volume's lists its chapters.

// "No chapters yet" is for a volume (or a title) with nothing in it, not for
// a title whose chapters are all in its volumes.
add_filter('render_block_core/query-no-results', function (string $content): string {
    if (is_tax('comic_series') && get_term_children(get_queried_object_id(), 'comic_series')) {
        return '';
    }

    return $content;
});

// A volume has no volumes of its own: drop the empty list.
add_filter('render_block_core/terms-query', function (string $content): string {
    return is_tax('comic_series') && !str_contains($content, '<li') ? '' : $content;
});

// A chapter's content is artwork, so its excerpt is blank unless one is written.
add_filter('render_block_core/post-excerpt', function (string $content, array $block, WP_Block $instance): string {
    if (($instance->context['postType'] ?? '') === 'comic_chapter' && trim(wp_strip_all_tags($content)) === '') {
        return '';
    }

    return $content;
}, 10, 3);
