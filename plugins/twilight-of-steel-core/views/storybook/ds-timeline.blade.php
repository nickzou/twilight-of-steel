{{-- Design System / Visualization / Timeline: the Timeline, as the Timeline block draws it, as on its card in the design system. --}}
@include('storybook.partials.ds')
@php
  $event = fn (string $date, string $title, string $text) => sprintf(
    '<!-- wp:twilight/timeline-event %s --><!-- wp:paragraph --><p>%s</p><!-- /wp:paragraph --><!-- /wp:twilight/timeline-event -->',
    wp_json_encode(['date' => $date, 'title' => $title]),
    esc_html($text)
  );
  $timeline = '<!-- wp:twilight/timeline --><ol class="wp-block-twilight-timeline timeline">'
    . $event('2041 – 2057', 'Ascent', 'Orbital yards come online and the first crews leave the home well for good.')
    . $event('2057 – 2112', 'Transit', 'Long-haul convoys cross the dark between stations. Supply lines hold, but margins thin each decade.')
    . $event('2112 – 2140', 'Contested arrival', 'Competing claims at the destination strain the charter. Talks continue under escort.')
    . $event('2140 – unknown', 'Settlement', 'No confirmed plan. Navigation data after this point is unreliable.')
    . '</ol><!-- /wp:twilight/timeline -->';
@endphp
<div class="ds-story">
  <div class="ds-grid" style="--ds-cell: 100%">
    <figure class="ds-atom" style="justify-items: stretch">
      {!! do_blocks($timeline) !!}
      <figcaption>The Timeline block (twilight/timeline); it has no code, tone or current yet</figcaption>
    </figure>
  </div>
</div>
