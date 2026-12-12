{{-- Site header block (src/blocks/site-header/render.php). The menu is rendered blocks. The Menu button stays hidden until view.ts runs, so without scripts the menu just wraps. --}}
<div {!! $wrapper !!}>
  <a class="site-header__brand" href="{{ $home }}" rel="home">
    <span class="site-header__mark" aria-hidden="true">◆</span>
    <span class="site-header__title">{{ $title }}</span>
    @if ($tagline)
      <span class="site-header__label">{{ $tagline }}</span>
    @endif
  </a>
  <button class="site-header__toggle" type="button" aria-expanded="false" aria-controls="{{ $menuId }}" hidden>
    Menu<span class="site-header__toggle-icon" aria-hidden="true"></span>
  </button>
  <div class="site-header__menu" id="{{ $menuId }}">{!! $menu !!}</div>
</div>
