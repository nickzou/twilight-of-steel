{{-- Design System / Colour: the palette, from theme.json. --}}
@include('storybook.partials.ds')
@php($palette = wp_get_global_settings(['color', 'palette', 'theme']))
<style>
  .ds-swatch { width: 100%; height: 4rem; border: 1px solid var(--wp--preset--color--line); box-sizing: border-box; }
</style>
<div class="ds-story">
  <section>
    <h2>Colour, Daylight</h2>
    <div class="ds-grid" style="--ds-cell: 10rem">
      @foreach ($palette as $colour)
        <figure class="ds-atom" style="justify-items: stretch">
          <div class="ds-swatch" style="background: var(--wp--preset--color--{{ $colour['slug'] }})"></div>
          <figcaption>{{ $colour['slug'] }}<br><code>{{ $colour['color'] }}</code></figcaption>
        </figure>
      @endforeach
    </div>
  </section>
</div>
