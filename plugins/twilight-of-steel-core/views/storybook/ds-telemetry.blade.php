{{-- Design System / Telemetry: the Readout and the Gauge. --}}
@include('storybook.partials.ds')
@php
  $readouts = [
    ['Rising', ['label' => 'Velocity', 'value' => '7.66', 'unit' => 'km/s', 'trend' => 'up', 'delta' => '+0.12 / min', 'deltaTone' => 'green']],
    ['Falling, caution', ['label' => 'Fuel', 'value' => '38', 'unit' => '%', 'tone' => 'amber', 'trend' => 'down', 'delta' => '-2.4 / hr', 'deltaTone' => 'amber']],
    ['Plain', ['label' => 'Crew', 'value' => '06', 'unit' => 'of 06']],
    ['Fault', ['label' => 'O2 scrubber', 'value' => 'ERR', 'tone' => 'red', 'delta' => 'Fault 0x3F', 'deltaTone' => 'red']],
  ];
  $gauges = [
    ['Nominal', ['label' => 'Shield capacitor', 'value' => 54]],
    ['Past warn (70)', ['label' => 'Thruster load', 'value' => 82]],
    ['Past critical (90)', ['label' => 'Hull stress', 'value' => 96, 'display' => 'CRIT 96%']],
  ];
@endphp
<div class="ds-story">
  <section>
    <h2>Readout</h2>
    <div class="ds-grid" style="--ds-cell: 10rem">
      @foreach ($readouts as [$name, $readout])
        <figure class="ds-atom">{!! twilight_view('components.readout', $readout) !!}<figcaption>{{ $name }}</figcaption></figure>
      @endforeach
    </div>
  </section>
  <section>
    <h2>Gauge</h2>
    <div class="ds-grid" style="--ds-cell: 16rem">
      @foreach ($gauges as [$name, $gauge])
        <figure class="ds-atom" style="justify-items: stretch">{!! twilight_view('components.gauge', $gauge) !!}<figcaption>{{ $name }}</figcaption></figure>
      @endforeach
    </div>
  </section>
</div>
