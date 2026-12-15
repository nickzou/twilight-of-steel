<?php

// A post (templates/single.html): the breadcrumb trail, the standfirst and the
// related entries at the end.

// A post's log code (the core plugin's inc/post-numbers.php), or '' without it.
function twilight_theme_post_code(int|WP_Post $post): string
{
    return function_exists('twilight_post_code') ? twilight_post_code($post) : '';
}

// The trail reads News // Devlog // LOG-042: the blog is the site's home, so
// it starts from News, and ends at the post's code rather than its title,
// which is right under it.
add_filter('block_core_breadcrumbs_items', function (array $items): array {
    if (!is_singular('post') || count($items) < 2) {
        return $items;
    }

    if (!empty($items[0]['url']) && untrailingslashit($items[0]['url']) === untrailingslashit(home_url())) {
        $items[0]['label'] = __('News', 'twilight-of-steel');
    }

    $code = twilight_theme_post_code(get_queried_object_id());
    $last = array_key_last($items);
    if ($code !== '' && empty($items[$last]['url'])) {
        $items[$last] = ['label' => $code];
    }

    return $items;
});

// The standfirst is the post's own excerpt, when it has one. WordPress would
// otherwise make one from the opening words, which the post starts with anyway.
add_filter('render_block_core/post-excerpt', function (string $html, array $block, WP_Block $instance): string {
    if (!str_contains($block['attrs']['className'] ?? '', 'post-standfirst')) {
        return $html;
    }

    return has_excerpt($instance->context['postId'] ?? 0) ? $html : '';
}, 10, 3);

// Related entries: a query loop whose query has "twilightRelated": true shows
// three other posts from the post's categories, topped up with the latest
// posts when its categories have fewer.
add_filter('query_loop_block_query_vars', function (array $query, WP_Block $block): array {
    $post = get_queried_object();
    if (empty($block->context['query']['twilightRelated']) || !$post instanceof WP_Post) {
        return $query;
    }

    $count = (int) ($block->context['query']['perPage'] ?? 3) ?: 3;
    $related = get_posts([
        'category__in' => wp_get_post_categories($post->ID),
        'post__not_in' => [$post->ID],
        'posts_per_page' => $count,
        'fields' => 'ids',
    ]);
    if (count($related) < $count) {
        $related = [...$related, ...get_posts([
            'post__not_in' => [$post->ID, ...$related],
            'posts_per_page' => $count - count($related),
            'fields' => 'ids',
        ])];
    }

    return [
        ...$query,
        // An empty post__in would mean any post.
        'post__in' => $related ?: [0],
        'orderby' => 'post__in',
        'posts_per_page' => $count,
        'ignore_sticky_posts' => true,
    ];
}, 10, 2);
