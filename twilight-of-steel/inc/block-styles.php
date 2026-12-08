<?php

// The Instrument style: a gridded panel with corner brackets (assets/css/main.css),
// for framing facts, maps and pictures the way the ship's displays would.
add_action('init', function () {
    foreach (['core/group', 'core/image'] as $block) {
        register_block_style($block, [
            'name' => 'instrument',
            'label' => __('Instrument', 'twilight-of-steel'),
        ]);
    }
});
