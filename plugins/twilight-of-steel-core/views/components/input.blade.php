{{-- The design system's Input: a label, a field behind a prompt, an optional unit, and a hint or an error. $id names the field. --}}
@php($message = $error ?? $hint ?? null)
<div class="orb-field{{ !empty($error) ? ' orb-field-error' : '' }}">
  @if (!empty($label))<label class="orb-label" for="{{ $id }}">{{ $label }}</label>@endif
  <div class="orb-input-frame">
    <div class="orb-input-face">
      <span class="orb-input-prompt" aria-hidden="true">{{ $prompt ?? '>' }}</span>
      <input id="{{ $id }}" class="orb-input" value="{{ $value ?? '' }}" placeholder="{{ $placeholder ?? '' }}" aria-invalid="{{ !empty($error) ? 'true' : 'false' }}" @if ($message) aria-describedby="{{ $id }}-msg" @endif>
      @if (!empty($unit))<span class="orb-input-unit">{{ $unit }}</span>@endif
    </div>
  </div>
  @if ($message)
    <div id="{{ $id }}-msg" class="orb-field-msg{{ !empty($error) ? ' orb-fg-red' : '' }}">@if (!empty($error))@icon('warning', null, 12) @endif{{ $message }}</div>
  @endif
</div>
