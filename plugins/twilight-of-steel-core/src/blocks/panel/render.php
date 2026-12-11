<?php
/**
 * Panel block, rendered by views/blocks/panel.blade.php.
 *
 * @var array    $attributes
 * @var WP_Block $block
 */

$id = (int) ($attributes['id'] ?? 0);
$aspect = preg_replace('#[^0-9./ ]#', '', $attributes['aspectRatio'] ?? '4/3');

// The image's rendered width, for srcset: its share of the page grid on wide
// screens, the full screen on phones (where panels stack).
$columns = max(1, (int) ($block->context['twilight/pageLayout']['columnCount'] ?? 6));
$span = min($columns, max(1, (int) ($attributes['style']['layout']['columnSpan'] ?? $columns)));
$sizes = sprintf('(width <= 480px) 100vw, %dpx', ceil(1200 * $span / $columns));

$image = $id ? wp_get_attachment_image($id, 'full', false, array_filter([
    'alt' => $attributes['alt'] ?: null,
    'sizes' => $sizes,
    'loading' => 'lazy',
])) : '';

// Bubbles are stored in stage units: the stage is 1000 wide (STAGE_WIDTH in
// bubbles.tsx) and as tall as the panel's shape makes it. Turn them into
// percentages of the panel, and the font size into container units (1cqw is
// a hundredth of the panel's width), so they scale with it.
[$ratio_w, $ratio_h] = array_map('floatval', explode('/', $aspect) + [1, 1]);
$stage_height = $ratio_w > 0 && $ratio_h > 0 ? 1000 * $ratio_h / $ratio_w : 1000;
$percent = fn (float $value, float $of) => round($value / $of * 100, 3) . '%';

$bubbles = [];
foreach ($attributes['bubbles'] ?? [] as $bubble) {
    $text = trim(wp_kses($bubble['text'] ?? '', ['strong' => [], 'em' => [], 'b' => [], 'i' => [], 'br' => []]));
    if ($text === '') {
        continue;
    }
    $bubbles[] = [
        'class' => 'twilight-bubble is-' . sanitize_html_class($bubble['spec']['style'] ?? 'speech'),
        'style' => sprintf(
            'left: %s; top: %s; width: %s; font-size: %scqw',
            $percent((float) ($bubble['x'] ?? 0), 1000),
            $percent((float) ($bubble['y'] ?? 0), $stage_height),
            $percent((float) ($bubble['width'] ?? 280), 1000),
            round((float) ($bubble['size'] ?? 28) / 10, 3)
        ),
        'text' => $text,
    ];
}

// The panel's look (style.css, look.ts): its border, overlap and focal
// point, as custom properties: --twilight-d-* for every size, and
// --twilight-m-* for what's set for phones. index.tsx does the same in the
// editor. The wrapper's styles go through safecss_filter_attr(), which keeps
// custom properties but drops border-image and rgb(), so every value is
// checked here and colours are passed as hex.
$look_vars = function (array $look, string $prefix): string {
    $vars = [];
    $set = function (string $name, string $value) use (&$vars, $prefix) {
        $vars[] = "--twilight-{$prefix}-{$name}: {$value}";
    };
    $clamp = fn ($value, $min, $max) => min($max, max($min, (float) $value));

    if (isset($look['borderWidth'])) {
        $set('stroke-width', $clamp($look['borderWidth'], 0, 10) . 'px');
    }

    // The colour picker saves hex (#rrggbbaa with alpha); any rgb() is
    // converted.
    $color = trim((string) ($look['borderColor'] ?? ''));
    if (preg_match('/^rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)(?:[\s,\/]+([\d.]+)(%?))?\s*\)$/i', $color, $rgb)) {
        $alpha = isset($rgb[4]) && $rgb[4] !== '' ? (float) $rgb[4] / ($rgb[5] ? 100 : 1) : 1;
        $color = vsprintf('#%02x%02x%02x%02x', [
            ...array_map(fn ($channel) => min(255, (int) $channel), array_slice($rgb, 1, 3)),
            (int) round(min(1, $alpha) * 255),
        ]);
    }
    if (preg_match('/^(#[0-9a-f]{3,8}|[a-z]+|var\(--wp--preset--color--[\w-]+\))$/i', $color)) {
        $set('stroke-color', $color);
    }

    $gradient = trim((string) ($look['borderGradient'] ?? ''));
    if (preg_match('/^(repeating-)?(linear|radial|conic)-gradient\([\w\s#%.,()+\-]*\)$/i', $gradient)) {
        $set('border-gradient', $gradient);
    } elseif ($prefix === 'm' && array_key_exists('borderColor', $look)) {
        // A colour for phones replaces a gradient set for every size.
        $set('border-gradient', 'none');
    }

    $align = ['inside' => '0', 'center' => '0.5', 'outside' => '1'];
    if (isset($look['borderAlign'], $align[$look['borderAlign']])) {
        $set('stroke-align', $align[$look['borderAlign']]);
    }

    foreach (['offsetX' => 'offset-x', 'offsetY' => 'offset-y'] as $key => $name) {
        if (!empty($look[$key])) {
            $set($name, $clamp($look[$key], -50, 50) . '%');
        }
    }
    if (!empty($look['layer'])) {
        $set('layer', (string) (int) round($clamp($look['layer'], 0, 10)));
    }
    if (isset($look['focalPoint']['x'], $look['focalPoint']['y'])) {
        $set('focal', sprintf(
            '%s%% %s%%',
            round($clamp($look['focalPoint']['x'], 0, 1) * 100, 2),
            round($clamp($look['focalPoint']['y'], 0, 1) * 100, 2)
        ));
    }

    return implode('; ', $vars);
};

// Bubbles may hang over the panel's edge (bubbles.tsx). The outline drawing
// then reaches past the panel, by as much as its viewBox is wider than the
// stage, and the panel sits above its neighbours so they don't cover it.
$outlines = $bubbles ? twilight_sanitize_bubble_outlines($attributes['outlines'] ?? '') : '';
$outlines_inset = '0';
if (preg_match('/viewBox="0 0 ([\d.]+)/i', $outlines, $viewbox) && (float) $viewbox[1] > 1000) {
    $margin = ((float) $viewbox[1] - 1000) / 2;
    $outlines_inset = sprintf('-%s -%s', $percent($margin, $stage_height), $percent($margin, 1000));
}

$look_keys = ['borderWidth', 'borderColor', 'borderGradient', 'borderAlign', 'offsetX', 'offsetY', 'layer', 'focalPoint'];
$styles = array_filter([
    "aspect-ratio: {$aspect}",
    $look_vars(array_intersect_key($attributes, array_flip($look_keys)), 'd'),
    $look_vars(array_intersect_key((array) ($attributes['mobile'] ?? []), array_flip($look_keys)), 'm'),
]);
$wrapper = array_filter([
    'style' => implode('; ', $styles),
    'class' => $bubbles && !empty($attributes['overhang']) ? 'has-overhang' : '',
]);

echo twilight_view('blocks.panel', [
    'wrapper' => get_block_wrapper_attributes($wrapper),
    'image' => $image,
    'bubbles' => $bubbles,
    'outlines' => $outlines,
    'outlinesInset' => $outlines_inset,
]);
