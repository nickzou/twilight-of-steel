{{-- Design System / Chamfer: the cut corners, top left and bottom right, drawn as a frame around a face. --}}
@include('storybook.partials.ds')
<div class="ds-story">
  <section>
    <h2>Chamfer</h2>
    <div class="ds-grid" style="--ds-cell: 10rem">
      @foreach (['sm' => 'Buttons, inputs, tags', 'md' => 'Panels, alerts', 'lg' => 'Hero panels'] as $cut => $use)
        @php($polygon = "polygon(var(--chamfer-{$cut}) 0, 100% 0, 100% calc(100% - var(--chamfer-{$cut})), calc(100% - var(--chamfer-{$cut})) 100%, 0 100%, 0 var(--chamfer-{$cut}))")
        <figure class="ds-atom">
          <div style="padding: 1px; background: var(--line-strong); clip-path: {{ $polygon }}">
            <div style="width: 7rem; height: 4rem; background: var(--bg-200); clip-path: {{ $polygon }}"></div>
          </div>
          <figcaption>chamfer-{{ $cut }}<br>{{ $use }}</figcaption>
        </figure>
      @endforeach
    </div>
  </section>
</div>
