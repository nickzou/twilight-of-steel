<?php
/**
 * Timeline event block, rendered by views/blocks/timeline-event.blade.php.
 * Events without a title aren't shown.
 *
 * @var array    $attributes
 * @var string   $content    The description: the event's inner blocks.
 */

// The date and title are rich text with no formats allowed: escaped text.
$title = trim(wp_kses($attributes['title'] ?? '', []));
if ($title === '') {
    return;
}

$entry = (int) ($attributes['entry'] ?? 0);

echo twilight_view('blocks.timeline-event', [
    'wrapper' => get_block_wrapper_attributes(['class' => 'timeline-event']),
    'date' => trim(wp_kses($attributes['date'] ?? '', [])),
    'title' => $title,
    'url' => $entry && get_post_status($entry) === 'publish' ? (string) get_permalink($entry) : '',
    // An event starts with an empty paragraph, kept if nothing's typed in it.
    'description' => trim(wp_strip_all_tags($content)) === '' ? '' : trim($content),
]);
