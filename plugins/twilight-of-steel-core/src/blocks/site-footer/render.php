<?php
/**
 * Site footer block, rendered by views/blocks/site-footer.blade.php.
 *
 * @var array  $attributes
 * @var string $content    The links: the block's inner blocks.
 */

echo twilight_view('blocks.site-footer', [
    'wrapper' => get_block_wrapper_attributes(['class' => 'site-footer']),
    'year' => wp_date('Y'),
    'title' => get_bloginfo('name'),
    'tagline' => get_bloginfo('description'),
    'links' => $content,
]);
