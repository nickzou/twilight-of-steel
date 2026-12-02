<?php
/**
 * Panel block, rendered by views/blocks/panel.blade.php.
 *
 * @var array    $attributes
 * @var WP_Block $block
 */

$id = (int) ($attributes['id'] ?? 0);
$focal = $attributes['focalPoint'] ?? ['x' => 0.5, 'y' => 0.5];
$position = sprintf('%s%% %s%%', round($focal['x'] * 100, 2), round($focal['y'] * 100, 2));
$aspect = preg_replace('#[^0-9./ ]#', '', $attributes['aspectRatio'] ?? '4/3');

// The image's rendered width, for srcset: its share of the page grid on wide
// screens, the full screen on phones (where panels stack).
$columns = max(1, (int) ($block->context['twilight/pageLayout']['columnCount'] ?? 6));
$span = min($columns, max(1, (int) ($attributes['style']['layout']['columnSpan'] ?? $columns)));
$sizes = sprintf('(width <= 480px) 100vw, %dpx', ceil(1200 * $span / $columns));

$image = $id ? wp_get_attachment_image($id, 'full', false, array_filter([
    'alt' => $attributes['alt'] ?: null,
    'sizes' => $sizes,
    'style' => "object-position: {$position}",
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

// The panel's stroke (style.css): its width (0 to 10px), its colour or a
// gradient in its place, and its position on the panel's edge. It's drawn
// over the panel rather than as a CSS border, so it can sit inside, across
// or outside the edge; index.tsx does the same in the editor. Everything
// goes in as custom properties: the wrapper's styles go through
// safecss_filter_attr(), which keeps those but drops border-image.
$wrapper = ['style' => "aspect-ratio: {$aspect}", 'class' => ''];
$width = min(10, max(0, (float) ($attributes['borderWidth'] ?? 3)));
if ($width !== 3.0) {
    $wrapper['style'] .= "; --twilight-stroke-width: {$width}px";
}
// The colour picker saves hex (#rrggbbaa with alpha). safecss_filter_attr()
// drops rgb() and the like, so any that turn up are converted to hex.
$color = trim($attributes['borderColor'] ?? '');
if (preg_match('/^rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)(?:[\s,\/]+([\d.]+)(%?))?\s*\)$/i', $color, $rgb)) {
    $alpha = isset($rgb[4]) && $rgb[4] !== '' ? (float) $rgb[4] / ($rgb[5] ? 100 : 1) : 1;
    $color = vsprintf('#%02x%02x%02x%02x', [
        ...array_map(fn ($channel) => min(255, (int) $channel), array_slice($rgb, 1, 3)),
        (int) round(min(1, $alpha) * 255),
    ]);
}
if (preg_match('/^(#[0-9a-f]{3,8}|[a-z]+|var\(--wp--preset--color--[\w-]+\))$/i', $color)) {
    $wrapper['style'] .= "; --twilight-stroke-color: {$color}";
}
$gradient = trim($attributes['borderGradient'] ?? '');
if (preg_match('/^(repeating-)?(linear|radial|conic)-gradient\([\w\s#%.,()+\-]*\)$/i', $gradient)) {
    $wrapper['style'] .= "; --twilight-border-gradient: {$gradient}";
    $wrapper['class'] .= ' has-border-gradient';
}
$align = $attributes['borderAlign'] ?? 'inside';
if (in_array($align, ['center', 'outside'], true)) {
    $wrapper['class'] .= " is-stroke-{$align}";
}
$wrapper['class'] = trim($wrapper['class']);

// Overlap (style.css): the panel's offset from its place in the page grid,
// in percent of its own size, and its layer. index.tsx does the same.
$offset_x = min(50, max(-50, (float) ($attributes['offsetX'] ?? 0)));
$offset_y = min(50, max(-50, (float) ($attributes['offsetY'] ?? 0)));
$layer = min(10, max(0, (int) round((float) ($attributes['layer'] ?? 0))));
if ($offset_x) {
    $wrapper['style'] .= "; --twilight-offset-x: {$offset_x}%";
}
if ($offset_y) {
    $wrapper['style'] .= "; --twilight-offset-y: {$offset_y}%";
}
if ($layer) {
    $wrapper['style'] .= "; --twilight-layer: {$layer}";
}

echo twilight_view('blocks.panel', [
    'wrapper' => get_block_wrapper_attributes($wrapper),
    'image' => $image,
    'bubbles' => $bubbles,
    'outlines' => $bubbles ? twilight_sanitize_bubble_outlines($attributes['outlines'] ?? '') : '',
]);
