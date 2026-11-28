<?php

// Comic titles and their volumes, as one hierarchical taxonomy: a title is a
// top-level term and its volumes are its children. Chapters are filed under
// their volume (comic-chapters.php). Its archives are each title's and
// volume's table of contents, at /comics/<title>/ and /comics/<title>/<volume>/.

use Carbon_Fields\Container;
use Carbon_Fields\Field;

function twilight_register_comic_series(): void
{
    register_taxonomy('comic_series', ['comic_chapter'], [
        'labels' => [
            'name' => 'Titles & volumes',
            'singular_name' => 'Title or volume',
            'menu_name' => 'Titles & volumes',
            'all_items' => 'All titles & volumes',
            'edit_item' => 'Edit title or volume',
            'view_item' => 'View title or volume',
            'add_new_item' => 'Add title or volume',
            'parent_item' => 'Title',
            'parent_item_colon' => 'Title:',
            'search_items' => 'Search titles & volumes',
            'not_found' => 'No titles or volumes found.',
            'back_to_items' => '← Back to titles & volumes',
        ],
        'hierarchical' => true,
        'show_in_rest' => true,
        'show_admin_column' => true,
        'rewrite' => ['slug' => 'comics', 'with_front' => false, 'hierarchical' => true],
    ]);
}
// After the chapter post type (9): its /comics/<title>/<volume>/<chapter> rule
// must be tried before this taxonomy's catch-all /comics/<path> rule.
add_action('init', 'twilight_register_comic_series');

add_action('carbon_fields_register_fields', function () {
    Container::make('term_meta', __('Comic details', 'twilight-of-steel-core'))
        ->where('term_taxonomy', '=', 'comic_series')
        ->add_fields([
            Field::make('image', 'comic_cover', __('Cover', 'twilight-of-steel-core')),
            // Terms have no order of their own, and by name "Volume 10" sorts
            // before "Volume 2".
            Field::make('text', 'comic_order', __('Order', 'twilight-of-steel-core'))
                ->set_attribute('type', 'number')
                ->set_help_text(__('Titles and volumes are listed by this number, lowest first.', 'twilight-of-steel-core')),
        ]);
});

// Term queries can ask for orderby "comic_order": by the Order field, lowest
// first, then by name, with no order counting as 0. The theme's Terms Query
// block lists a title's volumes this way.
add_filter('terms_clauses', function (array $clauses, array $taxonomies, array $args): array {
    if (($args['orderby'] ?? '') !== 'comic_order') {
        return $clauses;
    }

    global $wpdb;
    $clauses['join'] .= " LEFT JOIN {$wpdb->termmeta} AS comic_order"
        . " ON comic_order.term_id = t.term_id AND comic_order.meta_key = '_comic_order'";
    $clauses['orderby'] = 'ORDER BY CAST(COALESCE(comic_order.meta_value, 0) AS SIGNED), t.name';
    $clauses['order'] = 'ASC';

    return $clauses;
}, 10, 3);

// A title's or volume's details for block bindings: "cover" for an Image
// block's url, alt and id, "chapters" for a Paragraph ("3 chapters"). The term
// is the one a Terms Query block is listing, or else the archive's own.
add_action('init', function () {
    register_block_bindings_source('twilight/comic-series', [
        'label' => __('Title or volume', 'twilight-of-steel-core'),
        'uses_context' => ['termId', 'taxonomy'],
        'get_value_callback' => function (array $args, WP_Block $block, string $attribute) {
            $term_id = ($block->context['taxonomy'] ?? '') === 'comic_series'
                ? (int) ($block->context['termId'] ?? 0)
                : (is_tax('comic_series') ? get_queried_object_id() : 0);
            if (!$term_id) {
                return null;
            }

            switch ($args['key'] ?? '') {
                case 'cover':
                    $image = (int) carbon_get_term_meta($term_id, 'comic_cover');
                    if (!$image) {
                        return '';
                    }
                    return match ($attribute) {
                        'id' => $image,
                        'alt' => get_post_meta($image, '_wp_attachment_image_alt', true) ?: get_term($term_id)->name,
                        default => wp_get_attachment_image_url($image, 'large') ?: '',
                    };

                case 'chapters':
                    // A title's chapters are mostly in its volumes.
                    $count = array_sum(array_map(
                        fn (int $id) => (int) get_term($id)->count,
                        [$term_id, ...get_term_children($term_id, 'comic_series')]
                    ));
                    /* translators: %s: number of chapters. */
                    return sprintf(_n('%s chapter', '%s chapters', $count, 'twilight-of-steel-core'), number_format_i18n($count));
            }

            return null;
        },
    ]);
});

// The same order over the REST API, which the Terms Query block's editor
// preview uses.
add_filter('rest_comic_series_collection_params', function (array $params): array {
    $params['orderby']['enum'][] = 'comic_order';
    return $params;
});
