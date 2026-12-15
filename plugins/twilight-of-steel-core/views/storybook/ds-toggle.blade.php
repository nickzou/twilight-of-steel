{{-- Design System / Inputs / Toggle: the Toggle, as on its card in the design system. --}}
@include('storybook.partials.ds')
<div class="ds-story">
  <div class="ds-grid" style="--ds-cell: 12rem">
    <figure class="ds-atom">
      {!! twilight_view('components.toggle', ['label' => 'Autopilot', 'on' => true]) !!}
      <figcaption>On</figcaption>
    </figure>
    <figure class="ds-atom">
      {!! twilight_view('components.toggle', ['label' => 'Stealth mode']) !!}
      <figcaption>Off</figcaption>
    </figure>
    <figure class="ds-atom">
      {!! twilight_view('components.toggle', ['label' => 'Warp drive', 'disabled' => true]) !!}
      <figcaption>Disabled</figcaption>
    </figure>
  </div>
</div>
