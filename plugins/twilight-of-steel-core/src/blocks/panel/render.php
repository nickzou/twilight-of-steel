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

// The panel's stroke (style.css): the border block support's width and
// colour, its position on the panel's edge, and optionally a gradient in
// place of the colour. The support's own output is skipped (block.json): the
// stroke is drawn over the panel rather than as a CSS border, so it can sit
// inside, across or outside the edge. index.tsx does the same in the editor.
// Everything goes in as custom properties: the wrapper's styles go through
// safecss_filter_attr(), which keeps those but drops border-image. Sides set
// separately: the top one stands for all.
$border = $attributes['style']['border'] ?? [];
$stroke = [
    'width' => (string) ($border['width'] ?? $border['top']['width'] ?? ''),
    'color' => (string) ($border['color'] ?? $border['top']['color'] ?? ''),
    'gradient' => trim($attributes['borderGradient'] ?? ''),
];
$stroke['color'] = preg_replace('/^var:preset\|color\|([\w-]+)$/', 'var(--wp--preset--color--$1)', $stroke['color']);

$wrapper = ['style' => "aspect-ratio: {$aspect}", 'class' => ''];
if (preg_match('/^\d*\.?\d+(px|em|rem|%|vw|vh|cqw)?$/', $stroke['width'])) {
    $wrapper['style'] .= "; --twilight-stroke-width: {$stroke['width']}";
}
if (preg_match('/^(#[0-9a-f]{3,8}|[a-z]+|(rgba?|hsla?)\([\d\s.,%\/]+\)|var\(--wp--preset--color--[\w-]+\))$/i', $stroke['color'])) {
    $wrapper['style'] .= "; --twilight-stroke-color: {$stroke['color']}";
}
if (preg_match('/^(repeating-)?(linear|radial|conic)-gradient\([\w\s#%.,()+\-]*\)$/i', $stroke['gradient'])) {
    $wrapper['style'] .= "; --twilight-border-gradient: {$stroke['gradient']}";
    $wrapper['class'] .= ' has-border-gradient';
}
$align = $attributes['borderAlign'] ?? 'inside';
if (in_array($align, ['center', 'outside'], true)) {
    $wrapper['class'] .= " is-stroke-{$align}";
}
$wrapper['class'] = trim($wrapper['class']);

echo twilight_view('blocks.panel', [
    'wrapper' => get_block_wrapper_attributes($wrapper),
    'image' => $image,
    'bubbles' => $bubbles,
    'outlines' => $bubbles ? twilight_sanitize_bubble_outlines($attributes['outlines'] ?? '') : '',
]);
