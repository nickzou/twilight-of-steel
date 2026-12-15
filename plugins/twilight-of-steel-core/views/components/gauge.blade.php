{{-- The design system's Gauge: a segmented bar, 0 to 100, turning amber past $warn (70) and red past $critical (90). $display replaces the number. --}}
@php
  $value = max(0, min(100, (float) ($value ?? 0)));
  $n = $segments ?? 24;
  $warn = $warn ?? 70;
  $crit = $critical ?? 90;
  $lit = (int) round($value / 100 * $n);
  $state = $value > $crit ? 'red' : ($value > $warn ? 'amber' : 'ink');
@endphp
<div class="orb-gauge">
  <div class="orb-gauge-head">
    <span class="orb-label">{{ $label }}</span>
    <span class="orb-gauge-num orb-fg-{{ $state }}">{{ $display ?? round($value) . '%' }}</span>
  </div>
  <div class="orb-gauge-track" role="meter" aria-label="{{ $label }}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="{{ $value }}">
    @for ($i = 0; $i < $n; $i++)
      @php($pos = ($i + 1) / $n * 100)
      <span class="orb-seg{{ $i < $lit ? ' orb-seg-on orb-bg-' . ($pos > $crit ? 'red' : ($pos > $warn ? 'amber' : 'cyan')) : '' }}"></span>
    @endfor
  </div>
</div>
