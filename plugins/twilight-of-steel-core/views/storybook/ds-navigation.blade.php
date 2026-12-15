{{-- Design System / Navigation: Tabs, with a count on one. --}}
@include('storybook.partials.ds')
<div class="ds-story">
  <section>
    <h2>Tabs</h2>
    <figure class="ds-atom" style="justify-items: stretch">
      {!! twilight_view('components.tabs', ['items' => [['id' => 'nav', 'label' => 'Navigation'], ['id' => 'eng', 'label' => 'Engineering', 'count' => 3], ['id' => 'com', 'label' => 'Comms'], ['id' => 'sci', 'label' => 'Science']]]) !!}
      <figcaption>First selected; a count on Engineering</figcaption>
    </figure>
  </section>
</div>
