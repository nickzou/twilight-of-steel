{{-- Design System / Status: the StatusTag and the Alert. --}}
@include('storybook.partials.ds')
@php
  $tags = [['nominal', null], ['caution', 'Low fuel'], ['critical', 'Breach'], ['live', 'Live feed'], ['offline', null]];
  $alerts = [
    ['Critical', ['tone' => 'critical', 'code' => 'ALRT-9', 'title' => 'Hull breach — deck 4', 'text' => 'Pressure falling 3 kPa/s. Crew on deck 4 must move to section C.', 'actions' => twilight_view('components.button', ['variant' => 'danger', 'size' => 'sm', 'label' => 'Seal bulkhead']) . twilight_view('components.button', ['size' => 'sm', 'label' => 'Details'])]],
    ['Caution', ['tone' => 'caution', 'title' => 'Fuel reserve below 40%', 'text' => 'Return window closes in 6h 12m at current burn.']],
    ['Info', ['tone' => 'info', 'code' => 'MSG', 'title' => 'Transmission received', 'text' => 'Encrypted packet from relay station Theta.']],
  ];
@endphp
<div class="ds-story">
  <section>
    <h2>Status tag</h2>
    <div class="ds-grid" style="--ds-cell: 8rem">
      @foreach ($tags as [$status, $label])
        <figure class="ds-atom">{!! twilight_view('components.status-tag', array_filter(['status' => $status, 'label' => $label])) !!}<figcaption>{{ $status }}</figcaption></figure>
      @endforeach
    </div>
  </section>
  <section>
    <h2>Alert</h2>
    <div class="ds-grid" style="--ds-cell: 24rem">
      @foreach ($alerts as [$name, $alert])
        <figure class="ds-atom" style="justify-items: stretch">{!! twilight_view('components.alert', $alert) !!}<figcaption>{{ $name }}</figcaption></figure>
      @endforeach
    </div>
  </section>
</div>
