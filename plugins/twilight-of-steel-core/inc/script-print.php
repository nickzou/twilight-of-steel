<?php

// A script's printable version, laid out the way each format is handed over:
// a comic script a page per page with its lettering numbered, a screenplay
// in the standard indents, a novel draft as a double-spaced manuscript.
// Writer's notes are left out. It opens from the editor's Format panel
// (assets/js/script-editor.js) and the scripts list, at
// admin.php?action=twilight_print_script&post=<id>, for anyone who can edit
// the script. Rendered by views/print/, styled by assets/css/print.css.
//
// Page, panel, lettering and scene numbers come from where blocks sit, as
// they do in the editor, so they're counted here rather than stored.

function twilight_script_print_url(int $post_id): string
{
    return admin_url('admin.php?action=twilight_print_script&post=' . $post_id);
}

add_action('admin_action_twilight_print_script', function () {
    $post = get_post(absint($_GET['post'] ?? 0));
    if (!$post || $post->post_type !== 'script' || !current_user_can('edit_post', $post->ID)) {
        wp_die(esc_html__('This script doesn’t exist, or you can’t edit it.', 'twilight-of-steel-core'), 403);
    }

    echo twilight_view('print.script', [
        'script' => twilight_script_print($post),
        'stylesheet' => twilight_script_print_stylesheet(),
        'editUrl' => get_edit_post_link($post->ID, 'raw'),
        'lang' => get_bloginfo('language'),
    ]);
    exit;
});

// The scripts list links each script's printable version.
add_filter('post_row_actions', function (array $actions, WP_Post $post): array {
    if ($post->post_type === 'script' && current_user_can('edit_post', $post->ID)) {
        $actions['print'] = sprintf(
            '<a href="%s" target="_blank">%s</a>',
            esc_url(twilight_script_print_url($post->ID)),
            esc_html__('Print', 'twilight-of-steel-core')
        );
    }
    return $actions;
}, 10, 2);

function twilight_script_print_stylesheet(): string
{
    $file = dirname(__DIR__) . '/assets/css/print.css';
    return add_query_arg('ver', filemtime($file), plugins_url('assets/css/print.css', __DIR__));
}

// What views/print/ needs to print a script.
function twilight_script_print(WP_Post $post): array
{
    $format = twilight_script_format($post);
    $chapter = $format === 'comic' ? get_post((int) get_post_meta($post->ID, 'script_chapter', true)) : null;

    return twilight_script_print_data($format, $post->post_content, [
        'title' => get_the_title($post),
        'author' => get_the_author_meta('display_name', (int) $post->post_author),
        'date' => get_the_modified_date('', $post),
        'chapter' => $chapter?->post_type === 'comic_chapter' ? get_the_title($chapter) : '',
    ]);
}

// The same, from a format and block markup: Storybook prints the seed's
// scripts this way, without posts.
function twilight_script_print_data(string $format, string $content, array $about): array
{
    $formats = twilight_script_formats();
    $format = array_key_exists($format, $formats) ? $format : 'comic';
    $blocks = twilight_script_print_blocks(parse_blocks($content));

    $data = [
        'format' => $format,
        'label' => $formats[$format]['label'],
        'title' => ($about['title'] ?? '') ?: __('(no title)', 'twilight-of-steel-core'),
        'author' => $about['author'] ?? '',
        'date' => $about['date'] ?? '',
        'chapter' => $about['chapter'] ?? '',
        'words' => 0,
        'pages' => [],
        'scenes' => [],
        'prose' => '',
    ];

    return [...$data, ...match ($format) {
        'screenplay' => ['scenes' => twilight_script_print_scenes($blocks)],
        'novel' => [
            'prose' => implode('', array_map('render_block', $blocks)),
            'words' => twilight_script_print_words($blocks),
        ],
        default => ['pages' => twilight_script_print_pages($blocks)],
    }];
}

// The blocks that print: no writer's notes, at any depth, and none of the
// blank space between blocks.
function twilight_script_print_blocks(array $blocks): array
{
    $kept = [];
    foreach ($blocks as $block) {
        if ($block['blockName'] === 'twilight/script-note') {
            continue;
        }
        if ($block['blockName'] === null && trim($block['innerHTML']) === '') {
            continue;
        }

        // A container's innerContent holds a null where each inner block
        // goes; drop the nulls of the blocks taken out.
        if ($block['innerBlocks']) {
            $inner = [];
            $content = [];
            $i = 0;
            foreach ($block['innerContent'] as $piece) {
                if ($piece !== null) {
                    $content[] = $piece;
                    continue;
                }
                $child = twilight_script_print_blocks([$block['innerBlocks'][$i++]]);
                if ($child) {
                    $inner[] = $child[0];
                    $content[] = null;
                }
            }
            $block['innerBlocks'] = $inner;
            $block['innerContent'] = $content;
        }
        $kept[] = $block;
    }
    return $kept;
}

// Rich text as the blocks allow it: bold, italic and links.
function twilight_script_print_text(?string $html): string
{
    return trim(wp_kses((string) $html, [
        'strong' => [], 'b' => [], 'em' => [], 'i' => [], 'br' => [],
        'a' => ['href' => true],
    ]));
}

// Who speaks: their Codex entry's title when the line is linked to one, so a
// renamed character prints under their new name.
function twilight_script_print_speaker(array $attrs): string
{
    $character = (int) ($attrs['character'] ?? 0);
    $entry = $character ? get_post($character) : null;
    $name = $entry?->post_type === 'codex' ? get_the_title($entry) : '';

    return $name !== '' ? wp_strip_all_tags($name) : wp_strip_all_tags($attrs['speaker'] ?? '');
}

// The mark after the speaker's name: OFF, WHISPER in a comic, O.S., V.O. in
// a screenplay (as src/blocks/script-dialogue/index.tsx shows them).
function twilight_script_print_delivery(string $delivery, string $setting): string
{
    $marks = $setting === 'scene'
        ? ['off' => 'O.S.', 'vo' => 'V.O.']
        : ['off' => 'OFF', 'whisper' => 'WHISPER', 'thought' => 'THOUGHT', 'electronic' => 'ELEC', 'burst' => 'BURST'];

    return $marks[$delivery] ?? '';
}

// A comic script: its pages, their panels, and each panel's lettering,
// numbered across the page.
function twilight_script_print_pages(array $blocks): array
{
    $captions = [
        'narration' => __('Caption', 'twilight-of-steel-core'),
        'setting' => __('Caption (setting)', 'twilight-of-steel-core'),
        'editorial' => __('Editor’s note', 'twilight-of-steel-core'),
    ];

    $pages = [];
    foreach ($blocks as $page) {
        if ($page['blockName'] !== 'twilight/script-page') {
            continue;
        }

        $letter = 0;
        $panels = [];
        foreach ($page['innerBlocks'] as $panel) {
            if ($panel['blockName'] !== 'twilight/script-panel') {
                continue;
            }

            $lettering = [];
            foreach ($panel['innerBlocks'] as $block) {
                $attrs = $block['attrs'];
                $text = twilight_script_print_text($attrs['text'] ?? '');
                $lettering[] = match ($block['blockName']) {
                    'twilight/script-dialogue' => [
                        'number' => ++$letter,
                        'label' => twilight_script_print_speaker($attrs),
                        'mark' => twilight_script_print_delivery($attrs['delivery'] ?? '', 'panel'),
                        'text' => $text,
                        'note' => '',
                    ],
                    'twilight/script-caption' => [
                        'number' => ++$letter,
                        'label' => $captions[$attrs['kind'] ?? 'narration'] ?? $captions['narration'],
                        'mark' => '',
                        'text' => $text,
                        'note' => '',
                    ],
                    'twilight/script-sfx' => [
                        'number' => ++$letter,
                        'label' => __('SFX', 'twilight-of-steel-core'),
                        'mark' => '',
                        'text' => $text,
                        'note' => twilight_script_print_text($attrs['note'] ?? ''),
                    ],
                    default => null,
                };
            }

            $panels[] = [
                'number' => count($panels) + 1,
                'description' => twilight_script_print_text($panel['attrs']['description'] ?? ''),
                'lettering' => array_values(array_filter($lettering)),
            ];
        }

        $number = count($pages) + 1;
        $pages[] = [
            'number' => $number,
            // A left-hand page, reached by turning the page: where a reveal lands.
            'turn' => $number % 2 === 0,
            'panels' => $panels,
        ];
    }
    return $pages;
}

// A screenplay: its scenes, each a run of headings, action, dialogue and
// transitions.
function twilight_script_print_scenes(array $blocks): array
{
    $places = ['int' => 'INT.', 'ext' => 'EXT.', 'int-ext' => 'INT./EXT.'];
    $transitions = [
        'cut' => __('CUT TO:', 'twilight-of-steel-core'),
        'dissolve' => __('DISSOLVE TO:', 'twilight-of-steel-core'),
        'smash' => __('SMASH CUT TO:', 'twilight-of-steel-core'),
        'match' => __('MATCH CUT TO:', 'twilight-of-steel-core'),
        'fade-out' => __('FADE OUT.', 'twilight-of-steel-core'),
        'fade-black' => __('FADE TO BLACK.', 'twilight-of-steel-core'),
    ];

    $scenes = [];
    foreach ($blocks as $scene) {
        if ($scene['blockName'] !== 'twilight/scene') {
            continue;
        }

        $lines = [];
        foreach ($scene['innerBlocks'] as $block) {
            $attrs = $block['attrs'];
            $lines[] = match ($block['blockName']) {
                'twilight/scene-heading' => [
                    'type' => 'heading',
                    'text' => implode(' – ', array_filter([
                        trim(($places[$attrs['place'] ?? 'int'] ?? '') . ' ' . wp_strip_all_tags($attrs['location'] ?? '')),
                        wp_strip_all_tags($attrs['time'] ?? ''),
                    ], 'strlen')),
                    // The first heading is the scene's own, and carries its number.
                    'primary' => !array_filter($lines, fn (array $line) => $line['type'] === 'heading'),
                ],
                'twilight/script-action' => [
                    'type' => 'action',
                    'text' => twilight_script_print_text($attrs['text'] ?? ''),
                ],
                'twilight/script-dialogue' => [
                    'type' => 'dialogue',
                    'speaker' => twilight_script_print_speaker($attrs),
                    'mark' => twilight_script_print_delivery($attrs['delivery'] ?? '', 'scene'),
                    'parenthetical' => twilight_script_print_parenthetical($attrs['parenthetical'] ?? ''),
                    'text' => twilight_script_print_text($attrs['text'] ?? ''),
                ],
                'twilight/script-transition' => [
                    'type' => 'transition',
                    'text' => $transitions[$attrs['transition'] ?? 'cut'] ?? $transitions['cut'],
                ],
                default => null,
            };
            $lines = array_values(array_filter($lines));
        }

        $scenes[] = ['number' => count($scenes) + 1, 'lines' => $lines];
    }
    return $scenes;
}

// A parenthetical, in its brackets however it was typed.
function twilight_script_print_parenthetical(string $text): string
{
    $text = trim(wp_strip_all_tags($text), " \t\n()");
    return $text === '' ? '' : "({$text})";
}

// A novel draft's words, counted as the editor's word count does
// (assets/js/novel-word-count.js): the prose, not the chapter titles.
function twilight_script_print_words(array $blocks): int
{
    $words = 0;
    foreach ($blocks as $block) {
        if ($block['blockName'] === 'core/heading') {
            continue;
        }
        if ($block['innerBlocks']) {
            $words += twilight_script_print_words($block['innerBlocks']);
        }
        $text = html_entity_decode(wp_strip_all_tags(implode(' ', array_filter($block['innerContent'], 'is_string'))), ENT_QUOTES);
        $words += preg_match_all('/[\p{L}\p{N}]+(?:[\'’-][\p{L}\p{N}]+)*/u', $text);
    }
    return $words;
}
