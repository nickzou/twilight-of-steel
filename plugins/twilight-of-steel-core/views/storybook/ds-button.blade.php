{{-- Design System / Actions / Button: the Button, as on its card in the design system. --}}
@include('storybook.partials.ds')
<div class="ds-story">
  <div class="ds-grid" style="--ds-cell: 10rem">
    <figure class="ds-atom">
      {!! twilight_view('components.button', ['variant' => 'primary', 'icon' => '▶', 'label' => 'Engage']) !!}
      <figcaption>Primary, with icon</figcaption>
    </figure>
    <figure class="ds-atom">
      {!! twilight_view('components.button', ['label' => 'Plot course']) !!}
      <figcaption>Ghost</figcaption>
    </figure>
    <figure class="ds-atom">
      {!! twilight_view('components.button', ['variant' => 'danger', 'label' => 'Vent airlock']) !!}
      <figcaption>Danger</figcaption>
    </figure>
    <figure class="ds-atom">
      {!! twilight_view('components.button', ['size' => 'sm', 'label' => 'Scan']) !!}
      <figcaption>Small</figcaption>
    </figure>
    <figure class="ds-atom">
      {!! twilight_view('components.button', ['disabled' => true, 'label' => 'Offline']) !!}
      <figcaption>Disabled</figcaption>
    </figure>
  </div>
</div>
