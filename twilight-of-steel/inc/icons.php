<?php

// The design system's icons come from the core plugin (its inc/icons.php,
// twilight_icon()). Without the plugin the icons are left out, rather than
// the page failing on an undefined function.
function twilight_theme_icon(string $name, ?string $label = null, int $size = 16): string
{
    return function_exists('twilight_icon') ? twilight_icon($name, $label, $size) : '';
}
