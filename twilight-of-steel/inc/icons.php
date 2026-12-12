<?php

// The design system's icons come from the core plugin: twilight_icon('name')
// (its inc/icons.php). Plugins load before the theme, so this stand-in only
// runs without the plugin, and leaves the icons out rather than failing.
if (!function_exists('twilight_icon')) {
    function twilight_icon(string $name, ?string $label = null, int $size = 16): string
    {
        return '';
    }
}
