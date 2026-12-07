<!DOCTYPE html>
<html lang="en">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <title>{{ $seo['title'] ?? 'Axxanoid Studios' }}</title>
        @if(!empty($seo['description']))
            <meta name="description" content="{{ $seo['description'] }}">
            <meta property="og:description" content="{{ $seo['description'] }}">
        @endif
        <meta property="og:title" content="{{ $seo['title'] ?? 'Axxanoid Studios' }}">
        <meta property="og:type" content="website">
        @if(!empty($seo['canonical']))
            <link rel="canonical" href="{{ $seo['canonical'] }}">
            <meta property="og:url" content="{{ $seo['canonical'] }}">
        @endif
        @if(!empty($seo['image']))
            <meta property="og:image" content="{{ $seo['image'] }}">
        @endif
        @viteReactRefresh
        @vite(['resources/css/app.css', 'resources/js/main.jsx'])
    </head>
    <body class="bg-slate-950 text-slate-100 antialiased min-h-screen">
        <div id="root">
            @if(!empty($ssrEntry))
                <main>
                    <article>
                        <h1>{{ $ssrEntry['meta']['title'] }}</h1>
                        @if(!empty($ssrEntry['meta']['subtitle']))
                            <p>{{ $ssrEntry['meta']['subtitle'] }}</p>
                        @endif
                        @if(!empty($ssrEntry['raw']['charge_amount']))
                            <p>Price: {{ $ssrEntry['raw']['charge_amount'] }}</p>
                        @endif
                        @if(!empty($ssrEntry['raw']['estimated_turn_around']))
                            <p>Estimated turnaround: {{ $ssrEntry['raw']['estimated_turn_around'] }} hours</p>
                        @endif
                        @if(!empty($ssrEntry['raw']['deliverables']) && is_array($ssrEntry['raw']['deliverables']))
                            <h2>Key Deliverables</h2>
                            <ul>
                                @foreach($ssrEntry['raw']['deliverables'] as $item)
                                    <li>{{ $item }}</li>
                                @endforeach
                            </ul>
                        @endif
                        @if(!empty($ssrEntry['content']['body']))
                            <div>{!! strip_tags($ssrEntry['content']['body'], '<p><br><h2><h3><h4><ul><ol><li><strong><em><a><code><pre>') !!}</div>
                        @endif
                    </article>
                </main>
            @endif
        </div>
    </body>
</html>