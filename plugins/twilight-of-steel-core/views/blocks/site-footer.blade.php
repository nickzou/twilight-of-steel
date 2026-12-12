{{-- Site footer block (src/blocks/site-footer/render.php). The links are rendered blocks. --}}
<div {!! $wrapper !!}>
  <p class="site-footer__copyright">© {{ $year }} {{ $title }}@if ($tagline) // {{ $tagline }}@endif</p>
  <div class="site-footer__links">{!! $links !!}</div>
</div>
