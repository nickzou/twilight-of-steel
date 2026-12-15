{{-- Design System / Spacing: the 4px grid's steps, from theme.json. --}}
@include('storybook.partials.ds')
@php($steps = wp_get_global_settings(['spacing', 'spacingSizes', 'theme']))
<div class="ds-story">
  <section>
    <h2>Spacing</h2>
    <div style="display: grid; gap: var(--wp--preset--spacing--4)">
      @foreach ($steps as $step)
        <figure class="ds-atom" style="grid-template-columns: 8rem auto; align-items: center">
          <figcaption>space-{{ $step['slug'] }} // {{ $step['size'] }}</figcaption>
          <div style="width: var(--wp--preset--spacing--{{ $step['slug'] }}); height: var(--wp--preset--spacing--{{ $step['slug'] }}); background: var(--wp--preset--color--cyan)"></div>
        </figure>
      @endforeach
    </div>
  </section>
</div>
