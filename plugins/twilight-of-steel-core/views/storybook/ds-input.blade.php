{{-- Design System / Inputs / Input: the Input, as on its card in the design system. --}}
@include('storybook.partials.ds')
<div class="ds-story">
  <div class="ds-grid" style="--ds-cell: 18rem">
    <figure class="ds-atom" style="justify-items: stretch">
      {!! twilight_view('components.input', ['id' => 'ds-target', 'label' => 'Target designation', 'placeholder' => 'e.g. KEPLER-452B', 'hint' => 'Catalogue ID or coordinates']) !!}
      <figcaption>With hint</figcaption>
    </figure>
    <figure class="ds-atom" style="justify-items: stretch">
      {!! twilight_view('components.input', ['id' => 'ds-burn', 'label' => 'Burn duration', 'value' => '-14', 'unit' => 'SEC', 'error' => 'Must be a positive number']) !!}
      <figcaption>Error, with unit</figcaption>
    </figure>
  </div>
</div>
