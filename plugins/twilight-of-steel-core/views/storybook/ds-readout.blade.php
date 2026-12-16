{{-- Design System / Telemetry / Readout: the Readout, as on its card in the design system. --}}
@include('storybook.partials.ds')
<div class="ds-story">
  <div class="ds-grid" style="--ds-cell: 10rem">
    <figure class="ds-atom">
      {!! twilight_view('components.readout', ['label' => 'Velocity', 'value' => '7.66', 'unit' => 'km/s', 'trend' => 'up', 'delta' => '+0.12 / min', 'deltaTone' => 'green']) !!}
      <figcaption>Rising</figcaption>
    </figure>
    <figure class="ds-atom">
      {!! twilight_view('components.readout', ['label' => 'Fuel', 'value' => '38', 'unit' => '%', 'tone' => 'amber', 'trend' => 'down', 'delta' => '-2.4 / hr', 'deltaTone' => 'amber']) !!}
      <figcaption>Falling, amber</figcaption>
    </figure>
    <figure class="ds-atom">
      {!! twilight_view('components.readout', ['label' => 'Crew', 'value' => '06', 'unit' => 'of 06']) !!}
      <figcaption>Plain</figcaption>
    </figure>
    <figure class="ds-atom">
      {!! twilight_view('components.readout', ['label' => 'O2 scrubber', 'value' => 'ERR', 'tone' => 'red', 'delta' => 'Fault 0x3F', 'deltaTone' => 'red']) !!}
      <figcaption>Fault, red</figcaption>
    </figure>
  </div>
</div>
