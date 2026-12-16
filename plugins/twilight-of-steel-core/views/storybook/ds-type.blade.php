{{-- Design System / Type: the two faces and the type styles, from theme.json's families and sizes. --}}
@include('storybook.partials.ds')
@php
  $families = wp_get_global_settings(['typography', 'fontFamilies', 'theme']);
  $sizes = wp_get_global_settings(['typography', 'fontSizes', 'theme']);
  // How the design system sets each size: face, weight, line height, tracking and case.
  $styles = [
    'label' => ['mono', 500, '1rem', '0.12em', true, 'SYS-04 // THRUST'],
    'data' => ['mono', 400, '1.125rem', '0', false, 'LOG-002 // 24 NOV 2026'],
    'body' => ['display', 400, '1.3125rem', '0', false, 'Course plotted. Jump window opens in four minutes.'],
    'reading' => ['display', 400, '1.875rem', '0', false, 'Aldric Vane was the last captain of the Pass Watch.'],
    'lead' => ['display', 400, '1.875rem', '0', false, 'Why the comic is built from panels and real text.'],
    'heading' => ['display', 600, '1.875rem', '0.02em', false, 'Navigation subsystem'],
    'readout' => ['mono', 500, '2.25rem', '0', false, '98.6'],
    'display' => ['display', 600, '3.25rem', '0.02em', true, 'Orbital command'],
  ];
@endphp
<div class="ds-story">
  <section>
    <h2>Faces</h2>
    <div class="ds-grid" style="--ds-cell: 22rem">
      @foreach ($families as $family)
        <figure class="ds-atom">
          <div style="font: 500 1.75rem / 1.3 var(--wp--preset--font-family--{{ $family['slug'] }})">Aa Bb Gg 0123456789</div>
          <figcaption>{{ $family['slug'] }} // {{ $family['name'] }}</figcaption>
        </figure>
      @endforeach
    </div>
  </section>
  <section>
    <h2>Styles</h2>
    <div style="display: grid; gap: var(--wp--preset--spacing--6)">
      @foreach ($sizes as $size)
        @php([$face, $weight, $leading, $tracking, $upper, $sample] = $styles[$size['slug']] ?? ['display', 400, '1.5', '0', false, $size['name']])
        <figure class="ds-atom">
          <div style="font: {{ $weight }} var(--wp--preset--font-size--{{ $size['slug'] }}) / {{ $leading }} var(--wp--preset--font-family--{{ $face }}); letter-spacing: {{ $tracking }};{{ $upper ? ' text-transform: uppercase;' : '' }}{{ $face === 'mono' ? ' font-variant-numeric: tabular-nums;' : '' }}">{{ $sample }}</div>
          <figcaption>{{ $size['slug'] }} // {{ $face }} {{ $weight }} // {{ $size['size'] }}</figcaption>
        </figure>
      @endforeach
    </div>
  </section>
</div>
