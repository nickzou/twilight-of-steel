{{-- The design system's StatusTag. $status: nominal, caution, critical, live or offline; $label replaces the status's own word. Live and critical blink. --}}
@php
  $status = $status ?? 'nominal';
  $tone = ['nominal' => 'green', 'caution' => 'amber', 'critical' => 'red', 'live' => 'cyan', 'offline' => 'muted'][$status];
@endphp
<span class="orb-tag orb-tag-{{ $tone }}{{ in_array($status, ['live', 'critical'], true) ? ' orb-tag-pulse' : '' }}"><span class="orb-tag-dot" aria-hidden="true"></span>{{ $label ?? strtoupper($status) }}</span>
