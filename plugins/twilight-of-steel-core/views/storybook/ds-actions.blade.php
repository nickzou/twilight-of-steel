{{-- Design System / Actions: the Button's variants, sizes and states. --}}
@include('storybook.partials.ds')
@php
  $buttons = [
    ['Primary', ['variant' => 'primary', 'icon' => '▶', 'label' => 'Engage']],
    ['Ghost', ['label' => 'Plot course']],
    ['Danger', ['variant' => 'danger', 'label' => 'Vent airlock']],
    ['Small', ['size' => 'sm', 'label' => 'Scan']],
    ['Small primary', ['variant' => 'primary', 'size' => 'sm', 'icon' => '▶', 'label' => 'Subscribe']],
    ['Disabled', ['disabled' => true, 'label' => 'Offline']],
  ];
@endphp
<div class="ds-story">
  <section>
    <h2>Button</h2>
    <div class="ds-grid" style="--ds-cell: 10rem">
      @foreach ($buttons as [$name, $button])
        <figure class="ds-atom">{!! twilight_view('components.button', $button) !!}<figcaption>{{ $name }}</figcaption></figure>
      @endforeach
    </div>
  </section>
</div>
