<?php

// The design system's components (assets/css/design-system.css): its panels,
// buttons, readouts, gauges, tags, toggles, inputs, tabs, alerts and radar,
// for the theme's templates, the blocks' views and Storybook. Loaded on every
// page and in the editor's canvas, before the theme's own styles.

add_action('init', function () {
    $file = dirname(__DIR__) . '/assets/css/design-system.css';
    wp_register_style('twilight-design-system', plugins_url('assets/css/design-system.css', __DIR__), [], (string) filemtime($file));
});

add_action('wp_enqueue_scripts', fn () => wp_enqueue_style('twilight-design-system'), 5);
add_action('enqueue_block_assets', fn () => wp_enqueue_style('twilight-design-system'));
