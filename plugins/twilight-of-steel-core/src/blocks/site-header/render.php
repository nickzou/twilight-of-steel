<?php
/**
 * Site header block, rendered by views/blocks/site-header.blade.php.
 *
 * @var array  $attributes
 * @var string $content    The menu and button: the block's inner blocks.
 */

echo twilight_view('blocks.site-header', [
    'wrapper' => get_block_wrapper_attributes(['class' => 'site-header']),
    'home' => home_url('/'),
    'title' => get_bloginfo('name'),
    'tagline' => get_bloginfo('description'),
    'menuId' => wp_unique_id('site-header-menu-'),
    'menu' => $content,
]);
