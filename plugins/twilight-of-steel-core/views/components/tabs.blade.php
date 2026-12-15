{{-- The design system's Tabs, as drawn with $current selected; it has no script of its own. $items: [['id', 'label', 'count'?], ...]. --}}
<div role="tablist" class="orb-tabs">
  @foreach ($items as $i => $item)
    @php($on = $item['id'] === ($current ?? $items[0]['id']))
    <button type="button" role="tab" aria-selected="{{ $on ? 'true' : 'false' }}" tabindex="{{ $on ? 0 : -1 }}" class="orb-tab{{ $on ? ' orb-tab-on' : '' }}"><span class="orb-tab-idx" aria-hidden="true">{{ sprintf('%02d', $i + 1) }}</span>{{ $item['label'] }}@if (isset($item['count']))<span class="orb-tab-count">{{ $item['count'] }}</span>@endif</button>
  @endforeach
</div>
