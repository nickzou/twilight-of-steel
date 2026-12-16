{{-- Core Blocks: a sample of each core block in one of the inserter's sections ($section), labelled, in the page's column, as in a post. --}}
@include('storybook.partials.ds')
<style>
  .core-blocks {
    padding: var(--wp--preset--spacing--6);
  }
  .core-blocks .ds-atom {
    justify-items: stretch;
    padding-block: var(--wp--preset--spacing--4) var(--wp--preset--spacing--8);
    border-block-start: 1px solid var(--wp--preset--color--line);
  }
  .core-blocks .ds-atom > figcaption {
    order: -1;
  }
</style>
<div class="core-blocks is-layout-constrained">
  @foreach (twilight_storybook_core_blocks($section) as [$label, $html])
    <figure class="ds-atom">
      <figcaption>{{ $label }}</figcaption>
      <div class="is-layout-flow">{!! $html !!}</div>
    </figure>
  @endforeach
</div>
