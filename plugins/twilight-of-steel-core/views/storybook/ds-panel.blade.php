{{-- Design System / Containers / Panel: the Panel, as on its card in the design system. --}}
@include('storybook.partials.ds')
<div class="ds-story">
  <div class="ds-grid" style="--ds-cell: 22rem">
    <figure class="ds-atom" style="justify-items: stretch">
      {!! twilight_view('components.panel', ['title' => 'Reactor core', 'code' => 'SYS-01', 'footer' => 'UPLINK 12ms // SYNCED', 'body' => '<div style="display: flex; gap: 24px">' . twilight_view('components.readout', ['label' => 'Output', 'value' => '4.82', 'unit' => 'GW']) . twilight_view('components.readout', ['label' => 'Core temp', 'value' => '1,240', 'unit' => 'K']) . '</div>']) !!}
      <figcaption>Cyan, with footer</figcaption>
    </figure>
    <figure class="ds-atom" style="justify-items: stretch">
      {!! twilight_view('components.panel', ['title' => 'Hull integrity', 'code' => 'SYS-07', 'tone' => 'amber', 'body' => twilight_view('components.gauge', ['label' => 'Deck 4 pressure', 'value' => 76])]) !!}
      <figcaption>Amber</figcaption>
    </figure>
  </div>
</div>
