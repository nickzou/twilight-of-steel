{{-- Design System / Radius: corners are square; round is for true circles. --}}
@include('storybook.partials.ds')
<div class="ds-story">
  <section>
    <h2>Radius</h2>
    <div class="ds-grid" style="--ds-cell: 8rem">
      @foreach (['radius-0', 'radius-sm', 'radius-round'] as $radius)
        <figure class="ds-atom">
          <div style="width: 4rem; height: 4rem; border: 1px solid var(--line-strong); background: var(--bg-200); border-radius: var(--{{ $radius }})"></div>
          <figcaption>{{ $radius }}</figcaption>
        </figure>
      @endforeach
    </div>
  </section>
</div>
