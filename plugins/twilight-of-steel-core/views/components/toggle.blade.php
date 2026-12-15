{{-- The design system's Toggle, as drawn in a given state ($on); it has no script of its own. --}}
<button type="button" role="switch" aria-checked="{{ !empty($on) ? 'true' : 'false' }}" class="orb-toggle{{ !empty($on) ? ' orb-toggle-on' : '' }}" @if (!empty($disabled)) disabled @endif>
  <span class="orb-toggle-track" aria-hidden="true"><span class="orb-toggle-knob"></span></span>
  <span class="orb-toggle-label">{{ $label }}</span>
  <span class="orb-toggle-state" aria-hidden="true">{{ !empty($on) ? 'ON' : 'OFF' }}</span>
</button>
