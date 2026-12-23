<?php

// The admin screens' stylesheet (assets/css/admin.css), for the plugin's meta
// boxes and settings. Admin only: the site and the editor's canvas don't load it.

add_action('admin_enqueue_scripts', function () {
    $file = dirname(__DIR__) . '/assets/css/admin.css';
    wp_enqueue_style('twilight-admin', plugins_url('assets/css/admin.css', __DIR__), [], (string) filemtime($file));
});
