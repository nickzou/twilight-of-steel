<?php
/**
 * Star map block. The map is drawn in the browser by view.js from the
 * sector's data, passed in data-sector; the legend is plain HTML.
 *
 * @var array $attributes
 */

$width = max(100, min(4000, (int) ($attributes['width'] ?? 1000)));
$height = max(100, min(4000, (int) ($attributes['height'] ?? 700)));

$factions = [];
foreach ($attributes['factions'] ?? [] as $faction) {
    $color = is_array($faction) ? sanitize_hex_color($faction['color'] ?? '') : null;
    if (!$color || empty($faction['id'])) {
        continue;
    }
    $factions[] = [
        'id' => (string) $faction['id'],
        'name' => (string) ($faction['name'] ?? ''),
        'color' => $color,
    ];
}

$systems = [];
foreach ($attributes['systems'] ?? [] as $system) {
    if (!is_array($system) || empty($system['id'])) {
        continue;
    }
    $systems[] = array_filter([
        'id' => (string) $system['id'],
        'name' => (string) ($system['name'] ?? ''),
        'x' => max(0, min($width, (float) ($system['x'] ?? 0))),
        'y' => max(0, min($height, (float) ($system['y'] ?? 0))),
        'faction' => isset($system['faction']) ? (string) $system['faction'] : null,
        'reach' => isset($system['reach']) ? max(20, min(400, (float) $system['reach'])) : null,
        'influence' => isset($system['influence']) ? max(0, min(200, (float) $system['influence'])) : null,
        'hidden' => !empty($system['hidden']) ? true : null,
    ], fn ($value) => $value !== null);
}

$sector = [
    'width' => $width,
    'height' => $height,
    'reach' => max(10, min(1000, (float) ($attributes['reach'] ?? 130))),
    'lanes' => (bool) ($attributes['lanes'] ?? true),
    'factions' => $factions,
    'systems' => $systems,
];

// Claim points aren't shown, so aren't named.
$names = implode(', ', array_column(array_filter($systems, fn ($system) => empty($system['hidden'])), 'name'));
?>
<figure <?php echo get_block_wrapper_attributes(['data-sector' => wp_json_encode($sector)]); ?>>
    <svg viewBox="0 0 <?php echo $width; ?> <?php echo $height; ?>" role="img"
        aria-label="<?php echo esc_attr(sprintf(__('Star map of %s', 'twilight-of-steel-core'), $names)); ?>"></svg>
    <?php if ($factions) : ?>
        <ul class="twilight-star-map__legend">
            <?php foreach ($factions as $faction) : ?>
                <li style="--faction: <?php echo esc_attr($faction['color']); ?>"><?php echo esc_html($faction['name']); ?></li>
            <?php endforeach; ?>
        </ul>
    <?php endif; ?>
</figure>
