{{-- The design system's Panel: a titled container, cut at two corners. $body is HTML; $tone (cyan, amber, red, green) colours the tick. --}}
@php($tone = $tone ?? 'cyan')
<section class="orb-panel orb-tone-{{ $tone }}">
  <div class="orb-panel-inner">
    @if (!empty($title) || !empty($code))
      <header class="orb-panel-head">
        <span class="orb-panel-tick" aria-hidden="true"></span>
        <h3 class="orb-panel-title">{{ $title ?? '' }}</h3>
        @if (!empty($code))<span class="orb-panel-code">{{ $code }}</span>@endif
      </header>
    @endif
    <div class="orb-panel-body">{!! $body ?? '' !!}</div>
    @if (!empty($footer))<footer class="orb-panel-foot">{{ $footer }}</footer>@endif
  </div>
</section>
