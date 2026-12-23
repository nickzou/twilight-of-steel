{{-- The comic chapter screen's Scripts box (inc/scripts.php). Each script's url and title are already escaped. --}}
<ul>
  @foreach ($scripts as $script)
    <li><a href="{!! $script['url'] !!}">{!! $script['title'] !!}</a></li>
  @endforeach
</ul>
