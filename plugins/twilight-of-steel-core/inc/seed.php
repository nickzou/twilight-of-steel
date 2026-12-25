<?php

// `wp twilight seed`: fills an empty site with the sample content in
// seed/content.php, so a preview environment (scripts/preview.sh) has
// something of every kind to look at: Codex entries with a timeline, a comic
// title with volumes and chapters, a script in each format, pages and blog
// posts. Images are drawn
// here rather than shipped. Refuses to run on production, and runs once.

if (!defined('WP_CLI') || !WP_CLI) {
    return;
}

/**
 * Fills the site with sample content. For preview and local sites only.
 *
 * ## OPTIONS
 *
 * [--force]
 * : Seed again even if the site has been seeded before (adds a second copy).
 */
WP_CLI::add_command('twilight seed', function (array $args, array $assoc_args) {
    if (wp_get_environment_type() === 'production') {
        WP_CLI::error('Refusing to seed a production site.');
    }
    if (get_option('twilight_seeded') && empty($assoc_args['force'])) {
        WP_CLI::log('Already seeded; skipping. Use --force to seed again.');
        return;
    }

    require_once ABSPATH . 'wp-admin/includes/image.php';
    require_once ABSPATH . 'wp-admin/includes/file.php';
    require_once ABSPATH . 'wp-admin/includes/media.php';

    $seed = require dirname(__DIR__) . '/seed/content.php';
    $ids = ['image' => [], 'codex' => [], 'chapter' => []];

    // WordPress's starter content.
    foreach (['hello-world' => 'post', 'sample-page' => 'page'] as $slug => $type) {
        if ($post = get_page_by_path($slug, OBJECT, $type)) {
            wp_delete_post($post->ID, true);
        }
    }

    foreach ($seed['images'] as $key => [$width, $height, $top, $bottom]) {
        $ids['image'][$key] = twilight_seed_image($key, $width, $height, $top, $bottom);
    }
    WP_CLI::log(sprintf('Drew %d images.', count($ids['image'])));

    $types = [];
    foreach ($seed['codex_types'] as $name) {
        $types[$name] = twilight_seed_term($name, 'codex_type');
    }

    // Create every entry first, then fill in content, which links between them.
    $entries = [];
    foreach ($seed['codex'] as $entry) {
        $id = twilight_seed_post([
            'post_type' => 'codex',
            'post_title' => $entry['title'],
            'post_name' => $entry['slug'],
            'post_excerpt' => $entry['excerpt'],
            'post_parent' => isset($entry['parent']) ? $ids['codex'][$entry['parent']] : 0,
        ]);
        wp_set_object_terms($id, [$types[$entry['type']]], 'codex_type');
        set_post_thumbnail($id, $ids['image'][$entry['image']]);
        $ids['codex'][$entry['slug']] = $id;
        $entries[$id] = $entry['content'];
    }
    foreach ($entries as $id => $content) {
        wp_update_post(wp_slash(['ID' => $id, 'post_content' => twilight_seed_tokens($content(), $ids)]));
    }
    WP_CLI::log(sprintf('Wrote %d Codex entries.', count($entries)));

    $comics = $seed['comics'];
    $title = twilight_seed_term($comics['title']['name'], 'comic_series', [
        'slug' => $comics['title']['slug'],
        'description' => $comics['title']['description'],
    ]);
    carbon_set_term_meta($title, 'comic_cover', $ids['image'][$comics['title']['cover']]);
    carbon_set_term_meta($title, 'comic_order', 1);

    $volumes = [];
    foreach ($comics['volumes'] as $volume) {
        $volumes[$volume['slug']] = $id = twilight_seed_term($volume['name'], 'comic_series', [
            'slug' => $volume['slug'],
            'parent' => $title,
        ]);
        carbon_set_term_meta($id, 'comic_cover', $ids['image'][$volume['cover']]);
        carbon_set_term_meta($id, 'comic_order', $volume['order']);
    }

    foreach ($comics['chapters'] as $chapter) {
        $id = twilight_seed_post([
            'post_type' => 'comic_chapter',
            'post_title' => $chapter['title'],
            'post_excerpt' => $chapter['excerpt'],
            'post_content' => twilight_seed_tokens($chapter['content'](), $ids),
            // Reading order: the Chapter number field, copied here on save in the editor.
            'menu_order' => $chapter['number'],
        ]);
        wp_set_object_terms($id, [$volumes[$chapter['volume']]], 'comic_series');
        $ids['chapter']["{$chapter['volume']}/{$chapter['number']}"] = $id;
        carbon_set_post_meta($id, 'chapter_number', $chapter['number']);
        set_post_thumbnail($id, $ids['image'][$chapter['image']]);
    }
    WP_CLI::log(sprintf('Wrote a comic: %d volumes, %d chapters.', count($volumes), count($comics['chapters'])));

    // Scripts, one per format. Their format terms are kept in step with the
    // registry on init (inc/scripts.php), so they exist by now.
    foreach ($seed['scripts'] as $script) {
        $id = twilight_seed_post([
            'post_type' => 'script',
            'post_title' => $script['title'],
            'post_content' => twilight_seed_tokens($script['content'](), $ids),
        ]);
        wp_set_object_terms($id, $script['format'], 'script_format');
        if (isset($script['chapter'])) {
            update_post_meta($id, 'script_chapter', $ids['chapter'][$script['chapter']]);
        }
    }
    WP_CLI::log(sprintf('Wrote %d scripts.', count($seed['scripts'])));

    foreach ($seed['pages'] as $page) {
        twilight_seed_post([
            'post_type' => 'page',
            'post_title' => $page['title'],
            'post_name' => $page['slug'],
            'post_content' => twilight_seed_tokens($page['content'](), $ids),
        ]);
    }

    foreach ($seed['posts'] as $post) {
        $date = gmdate('Y-m-d H:i:s', time() - $post['days_ago'] * DAY_IN_SECONDS);
        $id = twilight_seed_post([
            'post_type' => 'post',
            'post_title' => $post['title'],
            'post_content' => twilight_seed_tokens($post['content'](), $ids),
            'post_excerpt' => $post['excerpt'] ?? '',
            'tags_input' => $post['tags'] ?? [],
            'post_date_gmt' => $date,
            'post_date' => get_date_from_gmt($date),
            'post_category' => [twilight_seed_term($post['category'], 'category')],
        ]);
        set_post_thumbnail($id, $ids['image'][$post['image']]);
        foreach ($post['comments'] ?? [] as [$author, $text, $minutes]) {
            $at = gmdate('Y-m-d H:i:s', strtotime($date) + $minutes * MINUTE_IN_SECONDS);
            wp_insert_comment([
                'comment_post_ID' => $id,
                'comment_author' => $author,
                'comment_content' => $text,
                'comment_date_gmt' => $at,
                'comment_date' => get_date_from_gmt($at),
                'comment_approved' => 1,
            ]);
        }
    }
    WP_CLI::log(sprintf('Wrote %d pages and %d posts.', count($seed['pages']), count($seed['posts'])));

    update_option('twilight_seeded', gmdate('c'));
    WP_CLI::success('Seeded.');
});

// wp_insert_post() expects slashed data, as from a form, and unslashes it:
// unslashed, the \u escapes in block attributes would lose their backslashes.
function twilight_seed_post(array $post): int
{
    $id = wp_insert_post(wp_slash(['post_status' => 'publish', 'post_author' => 1, ...$post]), true);
    if (is_wp_error($id)) {
        WP_CLI::error($id);
    }

    return $id;
}

function twilight_seed_term(string $name, string $taxonomy, array $args = []): int
{
    $existing = term_exists($args['slug'] ?? $name, $taxonomy, $args['parent'] ?? null);
    $term = $existing ?: wp_insert_term($name, $taxonomy, $args);
    if (is_wp_error($term)) {
        WP_CLI::error($term);
    }

    return (int) $term['term_id'];
}

// Replaces seed/content.php's tokens with the IDs and URLs seeding created.
// An ID token inside block attributes was encoded as a string; it becomes a
// number.
function twilight_seed_tokens(string $content, array $ids): string
{
    return preg_replace_callback('/"?\{(id|url):(image|codex):([a-z0-9-]+)\}"?/', function (array $m) use ($ids) {
        $id = $ids[$m[2]][$m[3]] ?? WP_CLI::error("Seed content refers to an unknown {$m[2]}: {$m[3]}");
        if ($m[1] === 'id') {
            return (string) $id;
        }

        $url = $m[2] === 'image' ? wp_get_attachment_url($id) : get_permalink($id);
        // Keep the quotes around a URL, which only ever sits inside a string.
        return str_replace("{{$m[1]}:{$m[2]}:{$m[3]}}", $url, $m[0]);
    }, $content);
}

// Draws a placeholder landscape and adds it to the media library: a sky
// fading from $top to $bottom, a sun, and three ridges of mountains, darker
// towards the front. The same key always draws the same picture.
function twilight_seed_image(string $key, int $width, int $height, string $top, string $bottom): int
{
    mt_srand(crc32($key));
    $image = imagecreatetruecolor($width, $height);
    [$t, $b] = [sscanf($top, '#%02x%02x%02x'), sscanf($bottom, '#%02x%02x%02x')];

    for ($y = 0; $y < $height; $y++) {
        $mix = $y / ($height - 1);
        $color = array_map(fn ($i) => (int) round($t[$i] + ($b[$i] - $t[$i]) * $mix), [0, 1, 2]);
        imageline($image, 0, $y, $width, $y, imagecolorallocate($image, ...$color));
    }

    $sun = (int) (min($width, $height) * 0.12);
    imagefilledellipse($image, (int) ($width * mt_rand(25, 75) / 100), (int) ($height * 0.32), $sun * 2, $sun * 2, imagecolorallocate($image, 255, 247, 230));

    foreach ([0.55, 0.68, 0.8] as $layer => $base) {
        // Each ridge darkens the sky's top colour a little more.
        $shade = array_map(fn ($c) => (int) ($c * (0.7 - $layer * 0.22)), $t);
        $points = [0, $height];
        $step = max(40, (int) ($width / mt_rand(6, 10)));
        for ($x = 0; $x <= $width + $step; $x += $step) {
            $points[] = min($x, $width);
            $points[] = (int) ($height * $base - mt_rand(0, (int) ($height * 0.22)));
        }
        array_push($points, $width, $height);
        imagefilledpolygon($image, $points, imagecolorallocate($image, ...$shade));
    }

    $file = wp_tempnam("{$key}.jpg");
    imagejpeg($image, $file, 82);
    imagedestroy($image);

    $id = media_handle_sideload(['name' => "{$key}.jpg", 'tmp_name' => $file], 0, ucwords(str_replace('-', ' ', $key)));
    if (is_wp_error($id)) {
        WP_CLI::error($id);
    }

    return $id;
}
