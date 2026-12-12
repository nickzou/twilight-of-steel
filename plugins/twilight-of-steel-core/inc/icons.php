<?php

// The design system's icons, printed inline as SVG so they take the text
// colour. The drawings are in src/icons/icons.json, which the block editor's
// Icon component (src/icons/Icon.tsx) draws from too, so both halves of the
// site show the same icons.
//
// From PHP: twilight_icon('play'), or in a Blade view @icon('play'). The
// theme goes through its own twilight_theme_icon(), which copes with this
// plugin being off. Without a label the icon is decorative and hidden from
// screen readers, so the text beside it has to carry its meaning; give a
// label when an icon stands alone. Size is in pixels; CSS can override it.

function twilight_icon(string $name, ?string $label = null, int $size = 16): string
{
    $d = twilight_icons()[$name] ?? null;
    if ($d === null) {
        _doing_it_wrong(__FUNCTION__, esc_html("No icon called {$name}."), '');
        return '';
    }

    $a11y = $label !== null && $label !== ''
        ? sprintf('role="img" aria-label="%s"', esc_attr($label))
        : 'aria-hidden="true"';

    return sprintf(
        '<svg class="twilight-icon" viewBox="0 0 16 16" width="%1$d" height="%1$d" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="square" stroke-linejoin="miter" focusable="false" %2$s><path d="%3$s"/></svg>',
        $size,
        $a11y,
        esc_attr($d)
    );
}

/** @return array<string, string> Each icon's path, by name. */
function twilight_icons(): array
{
    static $icons = null;

    return $icons ??= json_decode(
        file_get_contents(dirname(__DIR__) . '/src/icons/icons.json'),
        true,
        flags: JSON_THROW_ON_ERROR
    );
}
