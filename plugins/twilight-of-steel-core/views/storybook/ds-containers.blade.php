{{-- Design System / Containers: the Panel, with and without a footer, in its tones. --}}
@include('storybook.partials.ds')
<div class="ds-story">
  <section>
    <h2>Panel</h2>
    <div class="ds-grid" style="--ds-cell: 22rem">
      <figure class="ds-atom" style="justify-items: stretch">
        {!! twilight_view('components.panel', ['title' => 'Reactor core', 'code' => 'SYS-01', 'footer' => 'UPLINK 12ms // SYNCED', 'body' => '<div style="display: flex; gap: 24px">' . twilight_view('components.readout', ['label' => 'Output', 'value' => '4.82', 'unit' => 'GW']) . twilight_view('components.readout', ['label' => 'Core temp', 'value' => '1,240', 'unit' => 'K']) . '</div>']) !!}
        <figcaption>Panel // cyan, with footer</figcaption>
      </figure>
      @foreach (['amber' => 'Hull integrity', 'red' => 'Life support', 'green' => 'Navigation'] as $tone => $title)
        <figure class="ds-atom" style="justify-items: stretch">
          {!! twilight_view('components.panel', ['title' => $title, 'code' => 'SYS-0' . ($loop->index + 7), 'tone' => $tone, 'body' => twilight_view('components.gauge', ['label' => 'Deck 4 pressure', 'value' => [76, 94, 40][$loop->index]])]) !!}
          <figcaption>Panel // {{ $tone }}</figcaption>
        </figure>
      @endforeach
    </div>
  </section>
</div>
