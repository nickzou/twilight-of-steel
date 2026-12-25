<?php

// Scripts: the writing behind the comics, and any other draft (a screenplay, a
// novel). They're working documents, so they never appear on the site: no
// URLs, no archives, no search, and the REST API serves them only to people
// who can edit them. Each script has one format (script_format), which picks
// the blocks it's written in: see script-formats.php.

// The posts endpoint, but a published post is no more readable than a draft:
// only to someone who can edit it.
class Twilight_Private_Posts_Controller extends WP_REST_Posts_Controller
{
    public function check_read_permission($post)
    {
        return current_user_can('edit_post', $post->ID) && parent::check_read_permission($post);
    }
}

function twilight_register_scripts(): void
{
    register_post_type('script', [
        'labels' => [
            'name' => 'Scripts',
            'singular_name' => 'Script',
            'menu_name' => 'Scripts',
            'all_items' => 'All scripts',
            'add_new_item' => 'Add script',
            'edit_item' => 'Edit script',
            'new_item' => 'New script',
            'search_items' => 'Search scripts',
            'not_found' => 'No scripts found.',
        ],
        'public' => false,
        'show_ui' => true,
        'show_in_rest' => true,
        'rest_controller_class' => 'Twilight_Private_Posts_Controller',
        'menu_icon' => 'dashicons-edit-page',
        'menu_position' => 22,
        'supports' => ['title', 'editor', 'revisions', 'custom-fields'],
    ]);

    register_taxonomy('script_format', ['script'], [
        'labels' => [
            'name' => 'Formats',
            'singular_name' => 'Format',
            'menu_name' => 'Formats',
            'all_items' => 'All formats',
            'edit_item' => 'Edit format',
            'search_items' => 'Search formats',
            'not_found' => 'No formats found.',
        ],
        'public' => false,
        'show_ui' => true,
        // The formats are the registry's, not the editor's to add to.
        'show_in_menu' => false,
        'show_in_rest' => true,
        'show_admin_column' => true,
        'hierarchical' => true,
        'capabilities' => [
            'manage_terms' => 'do_not_allow',
            'edit_terms' => 'do_not_allow',
            'delete_terms' => 'do_not_allow',
            'assign_terms' => 'edit_posts',
        ],
        'default_term' => ['name' => 'Comic', 'slug' => 'comic'],
    ]);

    // A script belongs to a comic title or volume, as its chapters do.
    register_taxonomy_for_object_type('comic_series', 'script');

    // The comic chapter a comic script becomes. The chapter's edit screen links
    // back to its scripts.
    register_post_meta('script', 'script_chapter', [
        'type' => 'integer',
        'single' => true,
        'default' => 0,
        'show_in_rest' => true,
        'sanitize_callback' => 'absint',
        'auth_callback' => fn ($allowed, $key, int $post_id) => current_user_can('edit_post', $post_id),
    ]);
}
// After comic_series (10), which it adds the script post type to.
add_action('init', 'twilight_register_scripts', 11);

// Keep one term per format in the registry. Checked again whenever the
// registry changes, rather than on every request.
add_action('init', function () {
    $formats = twilight_script_formats();
    $fingerprint = md5(serialize(array_map(fn (array $format) => $format['label'], $formats)));
    if (get_option('twilight_script_formats') === $fingerprint) {
        return;
    }

    foreach ($formats as $slug => $format) {
        $term = get_term_by('slug', $slug, 'script_format');
        if ($term) {
            wp_update_term($term->term_id, 'script_format', ['name' => $format['label']]);
        } else {
            wp_insert_term($format['label'], 'script_format', ['slug' => $slug]);
        }
    }
    update_option('twilight_script_formats', $fingerprint);
}, 12);

// The format a script is written in: its script_format term, or the default
// for a script that hasn't been given one yet.
function twilight_script_format(WP_Post|int|null $post): string
{
    $terms = $post ? get_the_terms($post, 'script_format') : false;
    $slug = is_array($terms) && $terms ? $terms[0]->slug : '';

    return array_key_exists($slug, twilight_script_formats()) ? $slug : 'comic';
}

// The script editor's sidebar picks one format, but a REST request could send
// several. Keep the first.
add_action('rest_after_insert_script', function (WP_Post $post) {
    $terms = wp_get_object_terms($post->ID, 'script_format', ['fields' => 'ids']);
    if (is_array($terms) && count($terms) > 1) {
        wp_set_object_terms($post->ID, [(int) $terms[0]], 'script_format');
    }
});

// The comic chapter screen lists the scripts written for it.
add_action('add_meta_boxes_comic_chapter', function (WP_Post $chapter) {
    $scripts = array_filter(
        get_posts([
            'post_type' => 'script',
            'post_status' => 'any',
            'posts_per_page' => -1,
            'meta_key' => 'script_chapter',
            'meta_value' => $chapter->ID,
        ]),
        fn (WP_Post $script) => current_user_can('edit_post', $script->ID)
    );
    if (!$scripts) {
        return;
    }

    // Rendered by views/admin/chapter-scripts.blade.php.
    add_meta_box('twilight-chapter-scripts', _n('Script', 'Scripts', count($scripts), 'twilight-of-steel-core'), function () use ($scripts) {
        echo twilight_view('admin.chapter-scripts', [
            'scripts' => array_map(fn (WP_Post $script) => [
                'url' => esc_url(get_edit_post_link($script->ID)),
                'title' => esc_html(get_the_title($script) ?: __('(no title)', 'twilight-of-steel-core')),
            ], $scripts),
        ]);
    }, 'comic_chapter', 'side');
});
