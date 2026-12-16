{{-- Design System / Visualization / Radar: the Radar, as on its card in the design system. --}}
@include('storybook.partials.ds')
<div class="ds-story">
  <div class="ds-grid" style="--ds-cell: 16rem">
    <figure class="ds-atom">
      {!! twilight_view('components.radar', ['size' => 240, 'caption' => 'Sector 7G // 3 contacts', 'blips' => [['angle' => 40, 'distance' => 0.55, 'label' => 'TX-01'], ['angle' => 200, 'distance' => 0.8, 'tone' => 'amber', 'label' => 'UNK'], ['angle' => 300, 'distance' => 0.3, 'tone' => 'green', 'label' => 'ALLY']]]) !!}
      <figcaption>Three contacts in their tones</figcaption>
    </figure>
  </div>
</div>
