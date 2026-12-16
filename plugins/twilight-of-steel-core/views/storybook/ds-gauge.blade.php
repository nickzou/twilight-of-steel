{{-- Design System / Telemetry / Gauge: the Gauge, as on its card in the design system. --}}
@include('storybook.partials.ds')
<div class="ds-story">
  <div class="ds-grid" style="--ds-cell: 16rem">
    <figure class="ds-atom" style="justify-items: stretch">
      {!! twilight_view('components.gauge', ['label' => 'Shield capacitor', 'value' => 54]) !!}
      <figcaption>Below warn (70)</figcaption>
    </figure>
    <figure class="ds-atom" style="justify-items: stretch">
      {!! twilight_view('components.gauge', ['label' => 'Thruster load', 'value' => 82]) !!}
      <figcaption>Past warn</figcaption>
    </figure>
    <figure class="ds-atom" style="justify-items: stretch">
      {!! twilight_view('components.gauge', ['label' => 'Hull stress', 'value' => 96, 'display' => 'CRIT 96%']) !!}
      <figcaption>Past critical (90), own text</figcaption>
    </figure>
  </div>
</div>
