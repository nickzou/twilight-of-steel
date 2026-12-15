{{-- Design System / Inputs: the Toggle and the Input, in each state. --}}
@include('storybook.partials.ds')
<div class="ds-story">
  <section>
    <h2>Toggle</h2>
    <div class="ds-grid" style="--ds-cell: 12rem">
      <figure class="ds-atom">{!! twilight_view('components.toggle', ['label' => 'Autopilot', 'on' => true]) !!}<figcaption>On</figcaption></figure>
      <figure class="ds-atom">{!! twilight_view('components.toggle', ['label' => 'Stealth mode']) !!}<figcaption>Off</figcaption></figure>
      <figure class="ds-atom">{!! twilight_view('components.toggle', ['label' => 'Warp drive', 'disabled' => true]) !!}<figcaption>Disabled</figcaption></figure>
    </div>
  </section>
  <section>
    <h2>Input</h2>
    <div class="ds-grid" style="--ds-cell: 18rem">
      <figure class="ds-atom">{!! twilight_view('components.input', ['id' => 'ds-target', 'label' => 'Target designation', 'placeholder' => 'e.g. KEPLER-452B', 'hint' => 'Catalogue ID or coordinates']) !!}<figcaption>With hint</figcaption></figure>
      <figure class="ds-atom">{!! twilight_view('components.input', ['id' => 'ds-burn', 'label' => 'Burn duration', 'value' => '-14', 'unit' => 'SEC', 'error' => 'Must be a positive number']) !!}<figcaption>Error, with unit</figcaption></figure>
    </div>
  </section>
</div>
