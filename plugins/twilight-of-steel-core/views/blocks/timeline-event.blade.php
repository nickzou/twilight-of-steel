{{-- Timeline event block (src/blocks/timeline-event/render.php). The date and title are already-escaped text; the description is rendered blocks. --}}
<li {!! $wrapper !!}>
  @if ($date)
    <p class="timeline-date">{!! $date !!}</p>
  @endif
  <h3 class="timeline-title">
    @if ($url)
      <a href="{{ $url }}">{!! $title !!}</a>
    @else
      {!! $title !!}
    @endif
  </h3>
  @if ($description)
    <div class="timeline-description">{!! $description !!}</div>
  @endif
</li>
