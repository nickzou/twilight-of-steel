{{-- Design System / Visualization: the Radar, and the Timeline as the Timeline block draws it. --}}
@include('storybook.partials.ds')
@php
  $event = fn (string $date, string $title, string $text) => sprintf(
    '<!-- wp:twilight/timeline-event %s --><!-- wp:paragraph --><p>%s</p><!-- /wp:paragraph --><!-- /wp:twilight/timeline-event -->',
    wp_json_encode(['date' => $date, 'title' => $title]),
    esc_html($text)
  );
  $timeline = '<!-- wp:twilight/timeline --><ol class="wp-block-twilight-timeline timeline">'
    . $event('Year 312, Third Age', 'The first hold', 'Miners raise a palisade at the mouth of the Ironhold seam.')
    . $event('Year 340, Third Age', 'The Iron Compact', 'The hold-families swear to sell their iron through one hall, and to no one else.')
    . $event('Year 431, Third Age', 'The Long Winter', 'The thaw fails to come. Aldric Vane holds the pass with forty knights.')
    . '</ol><!-- /wp:twilight/timeline -->';
@endphp
<div class="ds-story">
  <section>
    <h2>Radar</h2>
    <figure class="ds-atom">
      {!! twilight_view('components.radar', ['size' => 240, 'caption' => 'Sector 7G // 3 contacts', 'blips' => [['angle' => 40, 'distance' => 0.55, 'label' => 'TX-01'], ['angle' => 200, 'distance' => 0.8, 'tone' => 'amber', 'label' => 'UNK'], ['angle' => 300, 'distance' => 0.3, 'tone' => 'green', 'label' => 'ALLY']]]) !!}
      <figcaption>Three contacts in their tones</figcaption>
    </figure>
  </section>
  <section>
    <h2>Timeline</h2>
    <figure class="ds-atom" style="justify-items: stretch">
      {!! do_blocks($timeline) !!}
      <figcaption>The Timeline block (twilight/timeline)</figcaption>
    </figure>
  </section>
</div>
