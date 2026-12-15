{{-- Design System / Status / Alert: the Alert, as on its card in the design system. --}}
@include('storybook.partials.ds')
<div class="ds-story">
  <div class="ds-grid" style="--ds-cell: 24rem">
    <figure class="ds-atom" style="justify-items: stretch">
      {!! twilight_view('components.alert', ['tone' => 'critical', 'code' => 'ALRT-9', 'title' => 'Hull breach — deck 4', 'text' => 'Pressure falling 3 kPa/s. Crew on deck 4 must move to section C.', 'actions' => twilight_view('components.button', ['variant' => 'danger', 'size' => 'sm', 'label' => 'Seal bulkhead']) . twilight_view('components.button', ['size' => 'sm', 'label' => 'Details'])]) !!}
      <figcaption>Critical, with actions</figcaption>
    </figure>
    <figure class="ds-atom" style="justify-items: stretch">
      {!! twilight_view('components.alert', ['tone' => 'caution', 'title' => 'Fuel reserve below 40%', 'text' => 'Return window closes in 6h 12m at current burn.']) !!}
      <figcaption>Caution</figcaption>
    </figure>
    <figure class="ds-atom" style="justify-items: stretch">
      {!! twilight_view('components.alert', ['tone' => 'info', 'code' => 'MSG', 'title' => 'Transmission received', 'text' => 'Encrypted packet from relay station Theta.']) !!}
      <figcaption>Info</figcaption>
    </figure>
  </div>
</div>
