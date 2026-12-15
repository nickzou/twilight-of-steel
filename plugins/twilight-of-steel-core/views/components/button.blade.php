{{-- The design system's Button. $variant: ghost (default), primary or danger; $size: sm for small; $icon: a glyph before the label. With $href it's a link. --}}
@php
  $class = 'orb-btn orb-btn-' . ($variant ?? 'ghost') . (($size ?? '') === 'sm' ? ' orb-btn-sm' : '');
@endphp
@if (!empty($href))
<a class="{{ $class }}" href="{{ $href }}"><span class="orb-btn-face">@if (!empty($icon))<span class="orb-btn-icon" aria-hidden="true">{{ $icon }}</span>@endif{{ $label }}</span></a>
@else
<button type="button" class="{{ $class }}" @if (!empty($disabled)) disabled @endif><span class="orb-btn-face">@if (!empty($icon))<span class="orb-btn-icon" aria-hidden="true">{{ $icon }}</span>@endif{{ $label }}</span></button>
@endif
