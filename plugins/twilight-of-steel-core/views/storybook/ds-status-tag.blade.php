{{-- Design System / Status / StatusTag: the StatusTag, as on its card in the design system. --}}
@include('storybook.partials.ds')
<div class="ds-story">
  <div class="ds-grid" style="--ds-cell: 8rem">
    <figure class="ds-atom">
      {!! twilight_view('components.status-tag', ['status' => 'nominal']) !!}
      <figcaption>Nominal</figcaption>
    </figure>
    <figure class="ds-atom">
      {!! twilight_view('components.status-tag', ['status' => 'caution', 'label' => 'Low fuel']) !!}
      <figcaption>Caution</figcaption>
    </figure>
    <figure class="ds-atom">
      {!! twilight_view('components.status-tag', ['status' => 'critical', 'label' => 'Breach']) !!}
      <figcaption>Critical</figcaption>
    </figure>
    <figure class="ds-atom">
      {!! twilight_view('components.status-tag', ['status' => 'live', 'label' => 'Live feed']) !!}
      <figcaption>Live</figcaption>
    </figure>
    <figure class="ds-atom">
      {!! twilight_view('components.status-tag', ['status' => 'offline']) !!}
      <figcaption>Offline</figcaption>
    </figure>
  </div>
</div>
