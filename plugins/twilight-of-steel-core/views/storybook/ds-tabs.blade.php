{{-- Design System / Navigation / Tabs: Tabs, as on its card in the design system. --}}
@include('storybook.partials.ds')
<div class="ds-story">
  <div class="ds-grid" style="--ds-cell: 100%">
    <figure class="ds-atom" style="justify-items: stretch">
      {!! twilight_view('components.tabs', ['items' => [['id' => 'nav', 'label' => 'Navigation'], ['id' => 'eng', 'label' => 'Engineering', 'count' => 3], ['id' => 'com', 'label' => 'Comms'], ['id' => 'sci', 'label' => 'Science']]]) !!}
      <figcaption>First selected; a count on Engineering</figcaption>
    </figure>
  </div>
</div>
