{{-- A printed script: its title page, then the script in its format's layout. $script comes from twilight_script_print_data(); rich text in it is already sanitised. --}}
<article class="script-print is-{{ $script['format'] }}">
  <header class="script-print-title">
    @if ($script['format'] === 'novel' && $script['words'])
      <p class="script-print-words">{{ sprintf(_n('%s word', '%s words', $script['words'], 'twilight-of-steel-core'), number_format_i18n($script['words'])) }}</p>
    @endif
    <h1>{{ $script['title'] }}</h1>
    @if ($script['chapter'])
      <p>{{ sprintf(__('The script for “%s”', 'twilight-of-steel-core'), $script['chapter']) }}</p>
    @endif
    @if ($script['author'])
      <p class="script-print-by">{{ $script['format'] === 'screenplay' ? __('Written by', 'twilight-of-steel-core') : __('by', 'twilight-of-steel-core') }}</p>
      <p>{{ $script['author'] }}</p>
    @endif
    @if ($script['date'])
      <p class="script-print-draft">{{ sprintf(__('%1$s, last saved %2$s', 'twilight-of-steel-core'), $script['label'], $script['date']) }}</p>
    @endif
  </header>

  @if ($script['format'] === 'comic')
    @include('print.comic')
  @elseif ($script['format'] === 'screenplay')
    @include('print.screenplay')
  @else
    <div class="script-print-prose">{!! $script['prose'] !!}</div>
  @endif
</article>
