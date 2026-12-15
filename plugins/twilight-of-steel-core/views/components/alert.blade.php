{{-- The design system's Alert: a hazard band over a title and text. $tone: caution (default), critical or info; $actions is HTML (buttons). --}}
@php
  $tone = $tone ?? 'caution';
  $colour = ['caution' => 'amber', 'critical' => 'red', 'info' => 'cyan'][$tone];
@endphp
<div role="{{ $tone === 'critical' ? 'alert' : 'status' }}" class="orb-alert orb-alert-{{ $colour }}">
  <div class="orb-alert-inner">
    <div class="orb-alert-band" aria-hidden="true"></div>
    <div class="orb-alert-body">
      <div class="orb-alert-title"><span class="orb-alert-code">{{ $code ?? strtoupper($tone) }}</span>{{ $title }}</div>
      @if (!empty($text))<div class="orb-alert-text">{{ $text }}</div>@endif
      @if (!empty($actions))<div class="orb-alert-actions">{!! $actions !!}</div>@endif
    </div>
  </div>
</div>
