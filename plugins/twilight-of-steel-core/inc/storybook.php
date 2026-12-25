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
    // Blocks that run on the Interactivity API (Accordion, Tabs) load as
    // script modules, with their state printed as data.
    $modules = wp_script_modules();
    $modules->print_import_map();
    $modules->print_enqueued_script_modules();
    $modules->print_script_module_data();
    $head = ob_get_clean();

    // Storybook runs the scripts in a story's HTML again so they take effect,
    // but not an import map, which the modules need to find
    // @wordpress/interactivity. A script that adds it does run.
    $head = preg_replace_callback('#<script[^>]*type="importmap"[^>]*>(.*?)</script>#s', fn (array $m): string => sprintf(
        '<script>(() => { const map = document.createElement("script"); map.type = "importmap"; map.textContent = %s; document.head.append(map); })();</script>',
        wp_json_encode($m[1])
    ), $head);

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

// The Core Blocks stories (stories/core-blocks.stories.ts): a sample of each
// core block in one of the inserter's sections (text, media, design, widgets,
// theme), rendered as a page would, each as [label, html].
// views/storybook/core-blocks.json holds the samples as the block editor saved
// them, with the seed's images as {id:image:<key>} and {url:image:<key>}.
function twilight_storybook_core_blocks(string $section): array
{
    $samples = json_decode(file_get_contents(dirname(__DIR__) . '/views/storybook/core-blocks.json'), true)[$section] ?? [];

    // Theme blocks show the post they're in, as on the post's own page: one
    // with comments and posts either side, from the seed.
    $post = get_page_by_path('building-a-comic-reader', OBJECT, 'post') ?: (get_posts(['numberposts' => 1])[0] ?? null);
    $context = [];
    if ($post) {
        $GLOBALS['wp_query'] = $GLOBALS['wp_the_query'] = new WP_Query(['p' => $post->ID]);
        $GLOBALS['wp_query']->the_post();
        $context = ['postId' => $post->ID, 'postType' => $post->post_type];
    }

    return array_map(function (array $sample) use ($context): array {
        $markup = preg_replace_callback('/\{(id|url):image:([a-z0-9-]+)\}/', function (array $m): string {
            $image = get_page_by_path($m[2], OBJECT, 'attachment');
            if (!$image) {
                return $m[1] === 'id' ? '0' : '';
            }
            return $m[1] === 'id' ? (string) $image->ID : wp_get_attachment_url($image->ID);
        }, $sample['markup']);

        // As the_content would: embeds before the blocks, shortcodes after.
        $markup = $GLOBALS['wp_embed']->autoembed($markup);
        $html = '';
        foreach (parse_blocks($markup) as $block) {
            // As render_block() does, with the post as context.
            $block = apply_filters('render_block_data', $block, $block, null);
            $html .= (new WP_Block($block, apply_filters('render_block_context', $context, $block, null)))->render();
        }

        return [$sample['label'], do_shortcode($html)];
    }, $samples);
}

// The Script stories (stories/script.stories.ts): the seed's sample script in
// a format (seed/content.php), printed. A speaker linked to a Codex entry
// keeps the link if the site has that entry, as a seeded site does.
function twilight_storybook_script(string $format): array
{
    $seed = require dirname(__DIR__) . '/seed/content.php';
    $script = array_values(array_filter($seed['scripts'], fn (array $script) => $script['format'] === $format))[0] ?? null;
    if (!$script) {
        return twilight_script_print_data($format, '', []);
    }

    $content = preg_replace_callback('/"\{id:codex:([a-z0-9-]+)\}"/', function (array $m): string {
        $entry = get_page_by_path($m[1], OBJECT, 'codex');
        return (string) ($entry->ID ?? 0);
    }, ($script['content'])());

    return twilight_script_print_data($format, $content, [
        'title' => $script['title'],
        // The seed writes as the first user.
        'author' => get_the_author_meta('display_name', 1),
        'date' => wp_date(get_option('date_format')),
    ]);
}
