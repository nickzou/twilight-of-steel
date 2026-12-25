{{-- A screenplay's scenes, numbered in both margins at their headings, in the standard indents. --}}
@forelse ($script['scenes'] as $scene)
  <section class="script-print-scene">
    @foreach ($scene['lines'] as $line)
      @if ($line['type'] === 'heading')
        <h2 class="script-print-heading{{ $line['primary'] ? ' is-primary' : '' }}" @if ($line['primary']) data-scene="{{ $scene['number'] }}" @endif>{{ $line['text'] }}</h2>
      @elseif ($line['type'] === 'action')
        <p class="script-print-action">{!! $line['text'] !!}</p>
      @elseif ($line['type'] === 'dialogue')
        <div class="script-print-dialogue">
          <p class="script-print-cue">{{ $line['speaker'] }}@if ($line['mark']) ({{ $line['mark'] }})@endif</p>
          @if ($line['parenthetical'])
            <p class="script-print-parenthetical">{{ $line['parenthetical'] }}</p>
          @endif
          <p class="script-print-line">{!! $line['text'] !!}</p>
        </div>
      @else
        <p class="script-print-transition">{{ $line['text'] }}</p>
      @endif
    @endforeach
  </section>
@empty
  <p class="script-print-empty">{{ __('This screenplay has no scenes yet.', 'twilight-of-steel-core') }}</p>
@endforelse
