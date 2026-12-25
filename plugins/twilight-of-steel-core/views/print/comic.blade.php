{{-- A comic script's pages: each on a sheet of its own, its panels, and their lettering numbered across the page. --}}
@forelse ($script['pages'] as $page)
  <section class="script-print-sheet">
    <h2 class="script-print-page-head">
      {{ sprintf(__('Page %d', 'twilight-of-steel-core'), $page['number']) }}<span class="script-print-count">({{ sprintf(_n('%d panel', '%d panels', count($page['panels']), 'twilight-of-steel-core'), count($page['panels'])) }}{{ $page['turn'] ? ', ' . __('page turn', 'twilight-of-steel-core') : '' }})</span>
    </h2>
    @foreach ($page['panels'] as $panel)
      <div class="script-print-panel">
        <h3>{{ sprintf(__('Panel %d', 'twilight-of-steel-core'), $panel['number']) }}</h3>
        <p class="script-print-description">{!! $panel['description'] !!}</p>
        @if ($panel['lettering'])
          <ol class="script-print-lettering">
            @foreach ($panel['lettering'] as $letter)
              <li value="{{ $letter['number'] }}">
                <span class="script-print-cue">{{ $letter['label'] }}@if ($letter['mark']) ({{ $letter['mark'] }})@endif:</span>
                {!! $letter['text'] !!}
                @if ($letter['note'])
                  <span class="script-print-letter-note">({!! $letter['note'] !!})</span>
                @endif
              </li>
            @endforeach
          </ol>
        @endif
      </div>
    @endforeach
  </section>
@empty
  <p class="script-print-empty">{{ __('This script has no pages yet.', 'twilight-of-steel-core') }}</p>
@endforelse
