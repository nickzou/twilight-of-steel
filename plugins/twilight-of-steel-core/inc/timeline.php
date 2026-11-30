<?php

// The Timeline block was a Carbon Fields block (carbon-fields/timeline) with
// its events as fields. It's now a native block, src/blocks/timeline, with an
// Event block per event. `wp twilight migrate-timelines` converts saved posts
// from the old block to the new ones, once, after deploying the change.
// Unconverted timelines don't show on the site.

if (!defined('WP_CLI') || !WP_CLI) {
    return;
}

/**
 * Converts Carbon Fields timelines in every post to the native Timeline block.
 * Each changed post is saved with a revision, so it can be undone.
 *
 * ## OPTIONS
 *
 * [--dry-run]
 * : List the posts that would change, without changing them.
 */
WP_CLI::add_command('twilight migrate-timelines', function (array $args, array $assoc_args) {
    global $wpdb;

    $dry_run = (bool) ($assoc_args['dry-run'] ?? false);
    $ids = $wpdb->get_col(
        "SELECT ID FROM {$wpdb->posts}
         WHERE post_content LIKE '%<!-- wp:carbon-fields/timeline %'
           AND post_type NOT IN ('revision')"
    );

    foreach ($ids as $id) {
        $post = get_post((int) $id);
        $count = 0;
        $blocks = twilight_migrate_timeline_blocks(parse_blocks($post->post_content), $count);
        if (!$count) {
            continue;
        }

        if ($dry_run) {
            WP_CLI::log(sprintf('Would convert %d timeline(s) in #%d "%s".', $count, $post->ID, $post->post_title));
            continue;
        }

        // Slashed: wp_update_post() unslashes, which would strip the \u escapes
        // serialize_blocks() puts in attributes.
        $result = wp_update_post(wp_slash(['ID' => $post->ID, 'post_content' => serialize_blocks($blocks)]), true);
        if (is_wp_error($result)) {
            WP_CLI::warning(sprintf('#%d: %s', $post->ID, $result->get_error_message()));
            continue;
        }
        WP_CLI::log(sprintf('Converted %d timeline(s) in #%d "%s".', $count, $post->ID, $post->post_title));
    }

    WP_CLI::success($dry_run ? 'Dry run finished.' : 'Timelines converted.');
});

// Replaces old timeline blocks, at any depth, with new ones; $count counts them.
function twilight_migrate_timeline_blocks(array $blocks, int &$count): array
{
    foreach ($blocks as &$block) {
        if ($block['blockName'] === 'carbon-fields/timeline') {
            $block = twilight_migrated_timeline($block['attrs'] ?? []);
            $count++;
        } elseif (!empty($block['innerBlocks'])) {
            $block['innerBlocks'] = twilight_migrate_timeline_blocks($block['innerBlocks'], $count);
        }
    }

    return $blocks;
}

// A Timeline block holding an Event block per old event, matching what the
// blocks' save functions produce, so the editor accepts them as valid.
function twilight_migrated_timeline(array $attrs): array
{
    $events = [];
    foreach ($attrs['data']['events'] ?? [] as $event) {
        // Old descriptions are plain text or HTML: split them into paragraphs.
        $paragraphs = [];
        preg_match_all('#<p>(.*?)</p>#s', wpautop(trim($event['description'] ?? '')), $matches);
        foreach ($matches[1] as $html) {
            $html = trim(wp_kses_post($html));
            if ($html !== '') {
                $paragraphs[] = twilight_parsed_block('core/paragraph', [], [], ["<p>{$html}</p>"]);
            }
        }

        $events[] = twilight_parsed_block('twilight/timeline-event', array_filter([
            // Rich text: escaped text.
            'date' => esc_html(trim($event['date'] ?? '')),
            'title' => esc_html(trim($event['title'] ?? '')),
            'entry' => (int) ($event['entry'][0]['id'] ?? 0),
        ]), $paragraphs, array_fill(0, count($paragraphs), null));
    }

    $class = trim('wp-block-twilight-timeline timeline ' . ($attrs['className'] ?? ''));

    return twilight_parsed_block(
        'twilight/timeline',
        array_filter(['className' => $attrs['className'] ?? '']),
        $events,
        ['<ol class="' . esc_attr($class) . '">', ...array_fill(0, count($events), null), '</ol>']
    );
}

// A parsed block, as serialize_blocks() takes it. innerContent holds the
// block's own HTML, with null where each inner block goes.
function twilight_parsed_block(string $name, array $attrs, array $inner, array $content): array
{
    return [
        'blockName' => $name,
        'attrs' => $attrs,
        'innerBlocks' => $inner,
        'innerHTML' => implode('', array_filter($content, 'is_string')),
        'innerContent' => $content,
    ];
}
