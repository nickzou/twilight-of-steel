{{-- The design system's Radar: a scope with a sweeping beam and contacts. $blips: [['angle' (degrees), 'distance' (0 to 1), 'tone'?, 'label'?], ...]. --}}
@php
  $size = $size ?? 220;
  $r = $size / 2;
  $blips = $blips ?? [];
  $at = fn (float $deg, float $d) => [$r + sin(deg2rad($deg)) * $d, $r - cos(deg2rad($deg)) * $d];
@endphp
<figure class="orb-radar" style="width: {{ $size }}px">
  <svg viewBox="0 0 {{ $size }} {{ $size }}" width="{{ $size }}" height="{{ $size }}" role="img" aria-label="{{ $label ?? 'Radar, ' . count($blips) . ' contacts' }}">
    <circle cx="{{ $r }}" cy="{{ $r }}" r="{{ $r - 2 }}" class="orb-radar-face"/>
    @foreach ([0.25, 0.5, 0.75, 1] as $f)
      <circle cx="{{ $r }}" cy="{{ $r }}" r="{{ ($r - 2) * $f }}" class="orb-radar-ring"/>
    @endforeach
    @for ($a = 0; $a < 360; $a += 10)
      @php([$x1, $y1] = $at($a, $r - 2))
      @php([$x2, $y2] = $at($a, $r - 2 - ($a % 30 === 0 ? 8 : 4)))
      <line x1="{{ $x1 }}" y1="{{ $y1 }}" x2="{{ $x2 }}" y2="{{ $y2 }}" class="orb-radar-tick"/>
    @endfor
    <line x1="{{ $r }}" y1="2" x2="{{ $r }}" y2="{{ $size - 2 }}" class="orb-radar-ring"/>
    <line x1="2" y1="{{ $r }}" x2="{{ $size - 2 }}" y2="{{ $r }}" class="orb-radar-ring"/>
    <g class="orb-radar-sweep" style="transform-origin: {{ $r }}px {{ $r }}px">
      <path d="M{{ $r }} {{ $r }} L{{ $r - sin(M_PI / 6) * ($r - 2) }} {{ $r - cos(M_PI / 6) * ($r - 2) }} A{{ $r - 2 }} {{ $r - 2 }} 0 0 1 {{ $r }} 2 Z" class="orb-radar-wedge"/>
      <line x1="{{ $r }}" y1="{{ $r }}" x2="{{ $r }}" y2="2" class="orb-radar-beam"/>
    </g>
    @foreach ($blips as $blip)
      @php([$x, $y] = $at($blip['angle'], ($r - 2) * min(1, $blip['distance'])))
      <g class="orb-radar-blip orb-blip-{{ $blip['tone'] ?? 'cyan' }}">
        <circle cx="{{ $x }}" cy="{{ $y }}" r="3.5"/>
        @if (!empty($blip['label']))<text x="{{ $x + 7 }}" y="{{ $y + 3.5 }}" class="orb-radar-text">{{ $blip['label'] }}</text>@endif
      </g>
    @endforeach
  </svg>
  @if (!empty($caption))<figcaption class="orb-label">{{ $caption }}</figcaption>@endif
</figure>
