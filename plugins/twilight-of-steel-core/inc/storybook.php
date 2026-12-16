<?php

// Block previews for Storybook (.storybook/). Storybook's server renderer asks
// this endpoint for each story's HTML: POST /wp-json/twilight/v1/preview with
// a block's name and attributes, and it answers with the block rendered by its
// real render.php and Blade view, preceded by the styles the page would load.
// Or, for things that aren't blocks (the design system's sections), a Blade view from
// views/storybook/ with the story's args as its data.
//
// Local sites only: it renders any block for anyone, without logging in.

if (wp_get_environment_type() !== 'local') {
    return;
}

add_action('rest_api_init', function () {
    register_rest_route('twilight/v1', '/preview', [
        'methods' => 'POST',
        'permission_callback' => '__return_true',
        'args' => [
            // The block to render, such as twilight/panel.
            'block' => ['type' => 'string', 'default' => ''],
            // Or a view to render, such as storybook.icons.
            'view' => ['type' => 'string', 'default' => ''],
            'attributes' => ['type' => 'object', 'default' => []],
            // Inner blocks, as block markup: an event's description, say.
            'inner' => ['type' => 'string', 'default' => ''],
            // Markup to render the block inside, with <!-- story --> where it
            // goes: a timeline around an event.
            'parent' => ['type' => 'string', 'default' => ''],
            // Give a Panel the newest image in the media library, so stories
            // needn't know attachment IDs. `wp twilight seed` draws some.
            'sampleImage' => ['type' => 'boolean', 'default' => false],
        ],
        'callback' => 'twilight_storybook_preview',
    ]);
});

function twilight_storybook_preview(WP_REST_Request $request): WP_REST_Response
{
    $view = $request['view'];
    if ($view !== '' && !preg_match('/^storybook\.[a-z-]+$/', $view)) {
        return new WP_REST_Response(sprintf('<p>No story view called %s.</p>', esc_html($view)), 404);
    }

    $name = $request['block'];
    if ($view === '' && !WP_Block_Type_Registry::get_instance()->is_registered($name)) {
        return new WP_REST_Response(sprintf('<p>No block called %s.</p>', esc_html($name)), 404);
    }

    $attributes = $request['attributes'];
    if ($request['sampleImage']) {
        $images = get_posts(['post_type' => 'attachment', 'post_mime_type' => 'image', 'numberposts' => 1, 'fields' => 'ids']);
        $attributes['id'] = $images[0] ?? 0;
    }

    $inner = array_values(array_filter(parse_blocks($request['inner']), fn ($block) => $block['blockName'] !== null));
    $markup = serialize_block([
        'blockName' => $name,
        'attrs' => $attributes,
        'innerBlocks' => $inner,
        'innerHTML' => '',
        'innerContent' => array_fill(0, count($inner), null),
    ]);
    if ($request['parent'] !== '') {
        $markup = str_replace('<!-- story -->', $markup, $request['parent']);
    }

    // What a page enqueues up front (the theme's CSS, global styles), then the
    // blocks, which enqueue their own styles and any layout CSS as they render.
    // In a REST request WordPress enqueues every block's styles up front, as
    // the editor wants; a page loads only what it renders.
    remove_action('enqueue_block_assets', 'wp_enqueue_registered_block_scripts_and_styles');
    do_action('wp_enqueue_scripts');
    $html = $view !== '' ? twilight_view($view, $request['attributes']) : do_blocks($markup);
    wp_enqueue_stored_styles();

    ob_start();
    wp_print_font_faces();
    wp_print_styles();
    wp_print_scripts();
    $head = ob_get_clean();

    // Storybook proxies /wp-content and the rest to this site, so links to it
    // work from the Storybook page once they're relative.
    $site = untrailingslashit(home_url());
    $body = str_replace([$site, str_replace('/', '\/', $site)], '', $head . $html);

    $response = new WP_REST_Response();
    $response->header('Content-Type', 'text/html; charset=UTF-8');
    $response->set_data($body);
    return $response;
}

// The REST server would send the HTML as a JSON string; send it as is.
add_filter('rest_pre_serve_request', function (bool $served, WP_HTTP_Response $result, WP_REST_Request $request): bool {
    if ($request->get_route() !== '/twilight/v1/preview') {
        return $served;
    }
    echo $result->get_data();
    return true;
}, 10, 3);
