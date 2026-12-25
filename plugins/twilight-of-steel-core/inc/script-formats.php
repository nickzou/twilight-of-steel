<?php

// The script formats, and what each one is written in. A format lists its
// blocks (the editor offers a script only its format's blocks) and the
// template a new script of that format starts from, and may name a
// stylesheet for the editor's canvas (editor_style). Where blocks may go
// inside one another is up to each block's block.json "parent".
//
// A format whose blocks aren't built yet falls back to paragraphs, so the
// editor never opens with nothing to insert.

function twilight_script_formats(): array
{
    return [
        'comic' => [
            'label' => __('Comic', 'twilight-of-steel-core'),
            'blocks' => [
                'twilight/script-page',
                'twilight/script-panel',
                'twilight/script-dialogue',
                'twilight/script-caption',
                'twilight/script-sfx',
                'twilight/script-note',
            ],
            'template' => [['twilight/script-page', [], [['twilight/script-panel']]]],
        ],
        'screenplay' => [
            'label' => __('Screenplay', 'twilight-of-steel-core'),
            'blocks' => [
                'twilight/scene',
                'twilight/scene-heading',
                'twilight/script-action',
                'twilight/script-transition',
                'twilight/script-dialogue',
                'twilight/script-note',
            ],
            'template' => [['twilight/scene', [], [['twilight/scene-heading'], ['twilight/script-action']]]],
        ],
        'novel' => [
            'label' => __('Novel draft', 'twilight-of-steel-core'),
            'blocks' => ['core/paragraph', 'core/heading', 'core/separator', 'core/quote', 'core/list', 'core/list-item', 'twilight/script-note'],
            'template' => [
                ['core/heading', ['level' => 2, 'placeholder' => __('Chapter one', 'twilight-of-steel-core')]],
                ['core/paragraph'],
            ],
            // Core blocks are styled for the site, so prose gets a page of its own.
            'editor_style' => 'assets/css/novel-editor.css',
        ],
    ];
}

// The registry with what this site can actually show: only registered blocks,
// and a template that uses them. Formats are keyed by slug and carry their
// term's id for the editor's format picker.
function twilight_script_formats_available(): array
{
    $registry = WP_Block_Type_Registry::get_instance();
    $formats = [];

    foreach (twilight_script_formats() as $slug => $format) {
        $blocks = array_values(array_filter($format['blocks'], [$registry, 'is_registered']));
        $template = array_values(array_filter($format['template'], fn (array $block) => $registry->is_registered($block[0])));
        if (!$blocks || !$template) {
            $blocks = ['core/paragraph'];
            $template = [['core/paragraph']];
        }

        $term = get_term_by('slug', $slug, 'script_format');
        $style = isset($format['editor_style']) ? dirname(__DIR__) . '/' . $format['editor_style'] : '';
        $formats[$slug] = [
            'label' => $format['label'],
            'term' => $term ? $term->term_id : 0,
            'blocks' => $blocks,
            'template' => $template,
            // The format's own canvas styles, which the editor adds while the
            // format is chosen.
            'css' => $style && is_readable($style) ? (string) file_get_contents($style) : '',
        ];
    }

    return $formats;
}

// Every block that belongs to a format, other than core's.
function twilight_script_blocks(): array
{
    $blocks = array_merge(...array_column(twilight_script_formats(), 'blocks'));

    return array_values(array_unique(array_filter($blocks, fn (string $name) => !str_starts_with($name, 'core/'))));
}

// A script offers its format's blocks and nothing else; everything else
// offers no script blocks. After comic-blocks.php's filter (10), which keeps
// the comic art blocks to chapters.
add_filter('allowed_block_types_all', function (array|bool $allowed, WP_Block_Editor_Context $context): array|bool {
    if ($context->post?->post_type === 'script') {
        return twilight_script_formats_available()[twilight_script_format($context->post)]['blocks'];
    }

    if ($allowed === true) {
        $allowed = array_keys(WP_Block_Type_Registry::get_instance()->get_all_registered());
    }

    return is_array($allowed) ? array_values(array_diff($allowed, twilight_script_blocks())) : $allowed;
}, 20, 2);

// The script editor's sidebar: the format picker, the chapter link, and
// switching the allowed blocks, template and canvas styles when the format
// changes (assets/js/script-editor.js); the list of writer's notes
// (assets/js/script-notes.js); and a novel draft's word count
// (assets/js/novel-word-count.js).
add_action('enqueue_block_editor_assets', function () {
    if (get_current_screen()?->post_type !== 'script') {
        return;
    }

    $file = dirname(__DIR__) . '/assets/js/script-editor.js';
    wp_enqueue_script(
        'twilight-script-editor',
        plugins_url('assets/js/script-editor.js', __DIR__),
        ['wp-blocks', 'wp-components', 'wp-core-data', 'wp-data', 'wp-editor', 'wp-element', 'wp-i18n', 'wp-plugins'],
        (string) filemtime($file),
        true
    );
    wp_add_inline_script(
        'twilight-script-editor',
        'window.twilightScriptFormats = ' . wp_json_encode([
            'formats' => twilight_script_formats_available(),
            'default' => 'comic',
            // The script's printable version, once its ID is added.
            'printUrl' => admin_url('admin.php?action=twilight_print_script&post='),
        ]) . ';',
        'before'
    );

    $file = dirname(__DIR__) . '/assets/js/script-notes.js';
    wp_enqueue_script(
        'twilight-script-notes',
        plugins_url('assets/js/script-notes.js', __DIR__),
        ['wp-block-editor', 'wp-data', 'wp-editor', 'wp-element', 'wp-i18n', 'wp-plugins'],
        (string) filemtime($file),
        true
    );

    $file = dirname(__DIR__) . '/assets/js/novel-word-count.js';
    wp_enqueue_script(
        'twilight-novel-word-count',
        plugins_url('assets/js/novel-word-count.js', __DIR__),
        ['twilight-script-editor', 'wp-block-editor', 'wp-components', 'wp-data', 'wp-editor', 'wp-element', 'wp-i18n', 'wp-plugins'],
        (string) filemtime($file),
        true
    );
});
