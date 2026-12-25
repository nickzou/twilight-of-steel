{{-- A script's printable version (inc/script-print.php): the page on its own, outside the admin, with a bar to print it or go back that doesn't print. --}}
<!doctype html>
<html lang="{{ $lang }}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex">
  <title>{{ $script['title'] }}</title>
  <link rel="stylesheet" href="{{ $stylesheet }}">
</head>
<body class="script-print-page">
  <nav class="script-print-bar" aria-label="{{ __('Printable script', 'twilight-of-steel-core') }}">
    <a href="{{ $editUrl }}">{{ __('Back to the editor', 'twilight-of-steel-core') }}</a>
    <span>{{ __('Writer’s notes aren’t printed.', 'twilight-of-steel-core') }}</span>
    <button type="button" onclick="window.print()">{{ __('Print', 'twilight-of-steel-core') }}</button>
  </nav>
  @include('print.document')
</body>
</html>
