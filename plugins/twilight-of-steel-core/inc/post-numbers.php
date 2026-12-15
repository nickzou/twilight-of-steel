<?php

// Posts are numbered in the order they were published, for the log codes the
// design gives them: the first post is LOG-001. A post keeps its number unless
// an older one is deleted, or a new one is backdated before it. Drafts and
// other post types have no number (0).
//
// The Post number block (src/blocks/post-number) prints it; the block editor
// reads it from the REST API as `twilight_number`.

function twilight_post_number(int|WP_Post $post): int
{
    global $wpdb;
    static $numbers = [];

    $post = get_post($post);
    if (!$post || $post->post_type !== 'post' || $post->post_status !== 'publish') {
        return 0;
    }

    // Count the published posts up to this one; posts published in the same
    // second go in the order they were created.
    return $numbers[$post->ID] ??= (int) $wpdb->get_var($wpdb->prepare(
        "SELECT COUNT(*) FROM {$wpdb->posts}
        WHERE post_type = 'post' AND post_status = 'publish'
        AND (post_date < %s OR (post_date = %s AND ID <= %d))",
        $post->post_date,
        $post->post_date,
        $post->ID
    ));
}

/** A post's number as a log code, such as LOG-042, or '' if it has none. */
function twilight_post_code(int|WP_Post $post, string $prefix = 'LOG-'): string
{
    $number = twilight_post_number($post);

    return $number ? sprintf('%s%03d', $prefix, $number) : '';
}

add_action('rest_api_init', function () {
    register_rest_field('post', 'twilight_number', [
        'get_callback' => fn (array $post) => twilight_post_number($post['id']),
        'schema' => [
            'description' => __('The post\'s place in publishing order, from 1; 0 if it isn\'t published.', 'twilight-of-steel-core'),
            'type' => 'integer',
            'context' => ['view', 'edit'],
            'readonly' => true,
        ],
    ]);
});
