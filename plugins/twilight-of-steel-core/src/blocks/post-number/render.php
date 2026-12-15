<?php
/**
 * Post number block: the post's log code (inc/post-numbers.php), or nothing
 * for a draft or anything that isn't a post.
 *
 * @var array    $attributes
 * @var WP_Block $block
 */

$code = twilight_post_code($block->context['postId'] ?? get_the_ID(), $attributes['prefix']);
if ($code === '') {
    return;
}

printf('<span %s>%s</span>', get_block_wrapper_attributes(), esc_html($code));
