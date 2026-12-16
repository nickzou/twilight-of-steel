<?php

// Sample content for `wp twilight seed` (inc/seed.php): what a preview site
// starts with. Content is block markup. Tokens stand in for things that only
// exist once seeding has created them:
//   {id:image:<key>}  {url:image:<key>}   a generated image (see 'images')
//   {id:codex:<slug>} {url:codex:<slug>}  a Codex entry

// One comic panel. $bubble adds the sample speech bubble, whose outline
// (seed/speech-bubble.svg) was drawn by comical-js for a 4/3 panel, around
// the first chapter's line in Anime Ace.
$panel = function (string $image, int $span, string $aspect = '4/3', ?string $bubble = null): string {
    $attrs = [
        'id' => "{id:image:{$image}}",
        'url' => "{url:image:{$image}}",
        'aspectRatio' => $aspect,
        'style' => [
            'layout' => ['columnSpan' => $span, 'rowSpan' => 1],
            '@mobile' => ['layout' => ['columnSpan' => 1, 'rowSpan' => 1]],
        ],
    ];
    if ($bubble !== null) {
        $attrs['bubbles'] = [[
            'id' => 'seed0001',
            'text' => $bubble,
            'x' => 311,
            'y' => 60,
            'width' => 280,
            'size' => 28,
            'spec' => [
                'version' => '1.0',
                'style' => 'speech',
                'level' => 1,
                'tails' => [[
                    'tipX' => 440, 'tipY' => 420,
                    'midpointX' => 446, 'midpointY' => 366,
                    'autoCurve' => true,
                ]],
            ],
        ]];
        $attrs['outlines'] = trim(file_get_contents(__DIR__ . '/speech-bubble.svg'));
        // What the outline was measured with (letteringOf in bubbles.tsx). If
        // the lettering changes, the editor redraws it when the chapter opens.
        $attrs['lettering'] = '"Anime Ace", "Comic Sans MS", cursive; v1';
    }

    return '<!-- wp:twilight/panel ' . serialize_block_attributes($attrs) . ' /-->';
};

$page = fn (string ...$panels) => "<!-- wp:twilight/comic-page -->\n<div class=\"wp-block-twilight-comic-page\">"
    . implode("\n", $panels) . "</div>\n<!-- /wp:twilight/comic-page -->";

$paragraphs = fn (string ...$texts) => implode("\n\n", array_map(
    fn (string $text) => "<!-- wp:paragraph -->\n<p>{$text}</p>\n<!-- /wp:paragraph -->",
    $texts
));

$event = fn (string $date, string $title, string $text, ?string $entry = null) => sprintf(
    '<!-- wp:twilight/timeline-event %s --><!-- wp:paragraph --><p>%s</p><!-- /wp:paragraph --><!-- /wp:twilight/timeline-event -->',
    // The entry token goes in quoted, and comes out as a number.
    serialize_block_attributes(array_filter(['date' => $date, 'title' => $title, 'entry' => $entry ? "{id:codex:{$entry}}" : null])),
    $text
);

return [
    // Placeholder art, drawn with GD: a sky from one colour to the other
    // behind layers of mountains. [width, height, top colour, bottom colour].
    'images' => [
        'reaches' => [1600, 900, '#22384f', '#a9c6d6'],
        'ironhold' => [1200, 900, '#2b2140', '#e0955a'],
        'aldric' => [900, 1200, '#3a2a2a', '#c9a27c'],
        'compact' => [1200, 900, '#1d2b24', '#8fb3a0'],
        'cover-title' => [800, 1200, '#1f2f45', '#9fc4d9'],
        'cover-volume-1' => [800, 1200, '#2e2350', '#efa45c'],
        'cover-volume-2' => [800, 1200, '#40202a', '#d8826e'],
        'panel-wide' => [1600, 1200, '#283a5a', '#c7d7e2'],
        'panel-left' => [1000, 1000, '#433055', '#e8a26a'],
        'panel-right' => [1000, 1000, '#1e3d3a', '#9cc9b4'],
        'panel-strip' => [2100, 900, '#4a2638', '#f0b27a'],
        'panel-tall' => [800, 1200, '#16243a', '#7ea6c9'],
    ],

    'codex_types' => ['Place', 'Character', 'Faction'],

    // In order: an entry's parent comes before it.
    'codex' => [
        [
            'slug' => 'the-northern-reaches',
            'title' => 'The Northern Reaches',
            'type' => 'Place',
            'image' => 'reaches',
            'excerpt' => 'The last inhabited lands before the ice: pine forest, iron mines and stubborn, self-governing holds.',
            'content' => fn () => implode("\n\n", [
                $paragraphs(
                    'The Northern Reaches are the last inhabited lands before the ice: a long belt of pine forest, broken hills and grey rivers that runs from the Shattered Coast in the west to the foothills of the Pale Spine in the east. Winters last half the year. Roads close with the first snow and do not open again until the thaw.',
                    'Few outsiders come north by choice. Those who do come for iron, timber and furs, or because there is nowhere further south that will still have them.'
                ),
                "<!-- wp:heading -->\n<h2 class=\"wp-block-heading\">Geography</h2>\n<!-- /wp:heading -->",
                $paragraphs('The land rises steadily from south to north. Lowland forest gives way to moorland, then to bare rock and old glacier. Three rivers drain the Reaches, and every settlement of any size sits on one of them.'),
                "<!-- wp:list -->\n<ul class=\"wp-block-list\">"
                    . "<!-- wp:list-item -->\n<li><strong>The Shattered Coast</strong>: sea cliffs and fjords, home to fishing villages and smugglers.</li>\n<!-- /wp:list-item -->\n\n"
                    . "<!-- wp:list-item -->\n<li><strong>The Greywood</strong>: dense pine forest covering most of the southern Reaches.</li>\n<!-- /wp:list-item -->\n\n"
                    . "<!-- wp:list-item -->\n<li><strong>The Pale Spine</strong>: the mountain range that marks the edge of the known world.</li>\n<!-- /wp:list-item -->"
                    . "</ul>\n<!-- /wp:list -->",
                "<!-- wp:heading -->\n<h2 class=\"wp-block-heading\">History</h2>\n<!-- /wp:heading -->",
                $paragraphs('The Reaches were settled late, by miners following seams of iron north out of the old kingdoms. The first holds were little more than fortified camps. Over three centuries they grew into walled towns, each ruled by whichever family controlled the nearest mine.'),
                '<!-- wp:twilight/timeline --><ol class="wp-block-twilight-timeline timeline">'
                    . $event('Year 312, Third Age', 'The first hold', 'Miners raise a palisade at the mouth of the Ironhold seam.', 'ironhold')
                    . $event('Year 340, Third Age', 'The Iron Compact', 'The hold-families swear to sell their iron through one hall, and to no one else.', 'the-iron-compact')
                    . $event('Year 431, Third Age', 'The Long Winter', 'The thaw fails to come. Aldric Vane holds the pass with forty knights.', 'aldric-vane')
                    . '</ol><!-- /wp:twilight/timeline -->',
                $paragraphs('The holds have never been united for long. They answer to the southern crown in name, pay its taxes when soldiers come to collect them, and otherwise govern themselves.'),
                "<!-- wp:quote -->\n<blockquote class=\"wp-block-quote\"><!-- wp:paragraph -->\n<p>The north does not forgive. It only forgets, and slowly.</p>\n<!-- /wp:paragraph --><cite>A saying of the holds</cite></blockquote>\n<!-- /wp:quote -->",
                "<!-- wp:heading -->\n<h2 class=\"wp-block-heading\">Notable places</h2>\n<!-- /wp:heading -->",
                $paragraphs('<a href="{url:codex:ironhold}">Ironhold</a> is the largest settlement in the Reaches and the only one with walls of stone rather than timber. Its forges supply steel to half the realm.'),
            ]),
        ],
        [
            'slug' => 'ironhold',
            'title' => 'Ironhold',
            'parent' => 'the-northern-reaches',
            'type' => 'Place',
            'image' => 'ironhold',
            'excerpt' => 'Fortress city of the north, and the only hold with walls of stone.',
            'content' => fn () => $paragraphs(
                'Ironhold sits where the Greyrun leaves the mountains, on a spur of rock above the oldest mine in the Reaches. Its walls were raised in stone a century after the first palisade, paid for in iron.',
                'The city is run from the Compact Hall, where the hold-families meet each autumn to set the price of steel for the year.'
            ),
        ],
        [
            'slug' => 'aldric-vane',
            'title' => 'Aldric Vane',
            'type' => 'Character',
            'image' => 'aldric',
            'excerpt' => 'A knight of the old order, and the last to hold the pass.',
            'content' => fn () => $paragraphs(
                'Aldric Vane was the last captain of the Pass Watch, a knightly order sworn to keep the mountain road open in winter.',
                'He is remembered in <a href="{url:codex:the-northern-reaches}">the Reaches</a> for the Long Winter, when he held the pass for a season with forty knights and no word from the south.'
            ),
        ],
        [
            'slug' => 'the-iron-compact',
            'title' => 'The Iron Compact',
            'type' => 'Faction',
            'image' => 'compact',
            'excerpt' => 'The hold-families’ league for selling iron, and the nearest thing the north has to a government.',
            'content' => fn () => $paragraphs(
                'The Iron Compact binds the hold-families to sell their iron through a single hall in <a href="{url:codex:ironhold}">Ironhold</a>. It has no army and no king, but no hold that has broken it has prospered.'
            ),
        ],
    ],

    // A title is a top-level term; its volumes are its children.
    'comics' => [
        'title' => [
            'name' => 'Twilight of Steel',
            'slug' => 'twilight-of-steel',
            'description' => 'An age of iron ends in ice. The saga of the last free holds, told across volumes.',
            'cover' => 'cover-title',
        ],
        'volumes' => [
            ['name' => 'Volume 1', 'slug' => 'volume-1', 'order' => 1, 'cover' => 'cover-volume-1'],
            ['name' => 'Volume 2', 'slug' => 'volume-2', 'order' => 2, 'cover' => 'cover-volume-2'],
        ],
        'chapters' => [
            [
                'volume' => 'volume-1',
                'number' => 1,
                'title' => 'The Pass',
                'image' => 'panel-wide',
                'excerpt' => 'Winter closes the mountain road, and someone is still trying to cross it.',
                'content' => fn () => implode("\n\n", [
                    $page(
                        $panel('panel-wide', 6, '4/3', 'The pass is closed. Nobody crosses before the thaw.'),
                        $panel('panel-left', 3, '1/1'),
                        $panel('panel-right', 3, '1/1')
                    ),
                    $page(
                        $panel('panel-right', 3, '1/1'),
                        $panel('panel-left', 3, '1/1'),
                        $panel('panel-strip', 6, '21/9')
                    ),
                    $page($panel('panel-tall', 6, '2/3')),
                ]),
            ],
            [
                'volume' => 'volume-1',
                'number' => 2,
                'title' => 'Thaw',
                'image' => 'panel-left',
                'excerpt' => 'The snow gives way, and with it the excuse to stay.',
                'content' => fn () => $page(
                    $panel('panel-strip', 6, '21/9'),
                    $panel('panel-left', 2, '1/1'),
                    $panel('panel-right', 2, '1/1'),
                    $panel('panel-left', 2, '1/1')
                ),
            ],
            [
                'volume' => 'volume-2',
                'number' => 1,
                'title' => 'Ironhold Gates',
                'image' => 'panel-right',
                'excerpt' => 'Stone walls, iron gates, and a city that does not open them.',
                'content' => fn () => $page(
                    $panel('panel-wide', 4, '4/3'),
                    $panel('panel-tall', 2, '2/3')
                ),
            ],
        ],
    ],

    'pages' => [
        [
            'slug' => 'about',
            'title' => 'About',
            'content' => fn () => $paragraphs(
                'Twilight of Steel is a story told in two ways: a comic, read chapter by chapter, and a Codex, the reference to the world it happens in.',
                'Start with <a href="/comics/">the comics</a>, or look something up in <a href="/codex/">the Codex</a>.'
            ),
        ],
        [
            'slug' => 'reading-the-comics',
            'title' => 'Reading the comics',
            'content' => fn () => $paragraphs(
                'On a phone, chapters scroll from top to bottom. On a larger screen they show one page at a time.',
                'Turn pages with the arrow keys, by tapping the right or left of the page, by swiping, or with the buttons below it. The last page of a chapter leads to the next.'
            ),
        ],
    ],

    // Newest last. 'days_ago' sets the publish date.
    'posts' => [
        [
            'title' => 'Welcome to Twilight of Steel',
            'category' => 'News',
            'excerpt' => 'A comic, an encyclopedia of its world, and a log of how both get made.',
            'tags' => ['Site'],
            'days_ago' => 30,
            'image' => 'reaches',
            'content' => fn () => $paragraphs(
                'This is the home of Twilight of Steel: the comic, the Codex, and notes on how both are made.',
                'The first chapters of Volume 1 are up now.'
            ),
        ],
        [
            'title' => 'Building a comic reader',
            'category' => 'Devlog',
            'excerpt' => 'Why the comic is built from panels and real text, not a stack of finished images.',
            'tags' => ['Comics', 'Site'],
            'days_ago' => 14,
            'image' => 'panel-wide',
            'content' => fn () => $paragraphs(
                'Most webcomics are a stack of images. These pages are made of panels instead, laid out on a grid that rearranges itself for phones.',
                'Speech bubbles are real text, so they stay sharp at any size and can be searched.'
            ),
            // [author, text, minutes after the post].
            'comments' => [
                ['Mara', 'Does the grid rearrange itself the same way for every page, or per page?', 90],
                ['Editor', 'Per page: each panel says how many columns it spans, and on a phone they stack.', 180],
            ],
        ],
        [
            'title' => 'Volume 2 begins',
            'category' => 'News',
            'excerpt' => 'The story moves north, to the gates of Ironhold.',
            'tags' => ['Comics'],
            'days_ago' => 2,
            'image' => 'cover-volume-2',
            'content' => fn () => $paragraphs(
                'Volume 2 opens at the gates of Ironhold. The first chapter is up today.'
            ),
        ],
    ],
];
