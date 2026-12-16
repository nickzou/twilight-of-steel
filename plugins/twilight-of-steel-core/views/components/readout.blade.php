{{-- The design system's Readout: a labelled number with its unit, and an optional change. $tone and $deltaTone: ink, muted, cyan, amber, red, green; $trend: up or down. --}}
@php($arrow = ($trend ?? '') === 'up' ? '▲' : (($trend ?? '') === 'down' ? '▼' : null))
<div class="orb-readout">
  <div class="orb-label">{{ $label }}</div>
  <div class="orb-readout-row">
    <span class="orb-readout-value orb-fg-{{ $tone ?? 'ink' }}">{{ $value }}</span>
    @if (!empty($unit))<span class="orb-readout-unit">{{ $unit }}</span>@endif
  </div>
  @if (!empty($delta) || $arrow)
    <div class="orb-readout-delta orb-fg-{{ $deltaTone ?? 'muted' }}">@if ($arrow)<span aria-hidden="true">{{ $arrow }} </span>@endif{{ $delta ?? '' }}</div>
  @endif
</div>
