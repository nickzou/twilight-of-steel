<?php

// The Instrument style: a cut-corner panel with a dot grid (assets/css/main.css),
// for framing facts, maps and pictures the way the ship's displays would.
add_action('init', function () {
    foreach (['core/group', 'core/image'] as $block) {
        register_block_style($block, [
            'name' => 'instrument',
            'label' => __('Instrument', 'twilight-of-steel'),
        ]);
    }
});

// The design system applied to WordPress's own blocks: a stylesheet per core
// block in assets/css/blocks/, named after the block (navigation.css for
// core/navigation). Each loads only on pages that show its block, and in the
// editor. Rules several blocks share (framed fields, buttons, list markers)
// are in main.css; what theme.json can say (faces, sizes, colours) is there.
add_action('init', function () {
    foreach (glob(get_theme_file_path('assets/css/blocks/*.css')) as $path) {
        $name = basename($path, '.css');
        wp_enqueue_block_style("core/{$name}", [
            'handle' => "twilight-of-steel-block-{$name}",
            'src' => get_theme_file_uri("assets/css/blocks/{$name}.css"),
            'path' => $path,
            'ver' => filemtime($path),
        ]);
    }
});
