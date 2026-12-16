{{-- Design System / Shadow: the glows. They belong to the Void (dark) theme; in Daylight, the site's theme, they're none, so these dots show no glow. --}}
@include('storybook.partials.ds')
<div class="ds-story">
  <section>
    <h2>Shadow</h2>
    <div class="ds-grid" style="--ds-cell: 12rem">
      @foreach (['cyan' => 'Live signal', 'red' => 'Critical'] as $tone => $use)
        <figure class="ds-atom">
          <span style="display: block; width: 0.75rem; height: 0.75rem; margin: 0.5rem; border-radius: 50%; background: var(--{{ $tone }}); box-shadow: var(--glow-{{ $tone }})"></span>
          <figcaption>glow-{{ $tone }} // none in Daylight<br>{{ $use }}</figcaption>
        </figure>
      @endforeach
    </div>
  </section>
</div>
