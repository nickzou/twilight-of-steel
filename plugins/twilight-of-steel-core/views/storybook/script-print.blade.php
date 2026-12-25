{{-- A script's printable version (views/print/), from the seed's sample script in $format, as it looks on screen. --}}
<link rel="stylesheet" href="{{ twilight_script_print_stylesheet() }}">
<div class="script-print-page">
  @include('print.document', ['script' => twilight_storybook_script($format)])
</div>
