{{-- The Icons story (stories/icons.stories.ts): every icon, or one by $name. --}}
@php
  $name = $name ?? '';
  $size = (int) ($size ?? 16);
  $label = $label ?? '';
  $color = sanitize_key($color ?? 'contrast');
@endphp
<style>
  .icons-story {
    color: var(--wp--preset--color--{{ $color }});
    font-family: var(--wp--preset--font-family--firjar);
    font-size: var(--wp--preset--font-size--small);
  }
  .icons-story ul {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(9rem, 1fr));
    gap: 0.5rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .icons-story li {
    display: grid;
    justify-items: center;
    gap: 0.75rem;
    padding: 1.25rem 0.5rem 1rem;
    background: var(--wp--preset--color--surface);
    border: 1px solid color-mix(in srgb, var(--wp--preset--color--slate) 25%, transparent);
  }
  .icons-story code {
    color: var(--wp--preset--color--slate);
  }
</style>
<div class="icons-story">
  @if ($name !== '')
    {!! twilight_icon($name, $label, $size) !!}
  @else
    <ul>
      @foreach (array_keys(twilight_icons()) as $icon)
        <li>{!! twilight_icon($icon, null, $size) !!}<code>{{ $icon }}</code></li>
      @endforeach
    </ul>
  @endif
</div>
