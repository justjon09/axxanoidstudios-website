<!DOCTYPE html>
<html lang="en">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <title>{{ $seo['title'] ?? 'Axxanoid Studios' }}</title>
        @if(!empty($seo['description']))
            <meta name="description" content="{{ $seo['description'] }}">
            <meta property="og:description" content="{{ $seo['description'] }}">
            <meta name="twitter:description" content="{{ $seo['description'] }}">
        @endif
        <meta property="og:site_name" content="Axxanoid Studios">
        <meta property="og:title" content="{{ $seo['title'] ?? 'Axxanoid Studios' }}">
        <meta property="og:type" content="{{ $seo['og_type'] ?? 'website' }}">
        <meta name="twitter:card" content="{{ !empty($seo['image']) ? 'summary_large_image' : 'summary' }}">
        <meta name="twitter:title" content="{{ $seo['title'] ?? 'Axxanoid Studios' }}">
        @if(!empty($seo['canonical']))
            <link rel="canonical" href="{{ $seo['canonical'] }}">
            <meta property="og:url" content="{{ $seo['canonical'] }}">
        @endif
        @if(!empty($seo['image']))
            <meta property="og:image" content="{{ $seo['image'] }}">
            <meta name="twitter:image" content="{{ $seo['image'] }}">
        @endif
        @if(!empty($seo['json_ld']))
            <script type="application/ld+json">{!! json_encode($seo['json_ld'], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE) !!}</script>
        @endif
        @viteReactRefresh
        @vite(['resources/css/app.css', 'resources/js/main.jsx'])
    </head>    
    <body class="bg-slate-950 text-slate-100 antialiased min-h-screen">
        <div id="root">
            @if(!empty($ssr))
                <main>
                    @if(!empty($ssr['nav']))
                        <nav aria-label="Primary">
                            <a href="/">Home</a>
                            @foreach($ssr['nav'] as $item)
                                <a href="{{ $item['url'] }}">{{ $item['label'] }}</a>
                            @endforeach
                            <a href="/contact">Contact</a>
                        </nav>
                    @endif

                    @if(($ssr['type'] ?? null) === 'home')
                        @if(!empty($ssr['featured']) && is_array($ssr['featured']))
                            <section>
                                <h2>Featured White Papers &amp; Case Studies</h2>
                                <ul>
                                    @foreach($ssr['featured'] as $item)
                                        <li>
                                            <a href="{{ $item['url'] }}">{{ $item['title'] }}</a>
                                            @if(!empty($item['description']))
                                                <p>{{ $item['description'] }}</p>
                                            @endif
                                        </li>
                                    @endforeach
                                </ul>
                            </section>
                        @endif
                        @if(!empty($ssr['cta_title']))
                            <section>
                                <h2>{{ $ssr['cta_title'] }}</h2>
                                @if(!empty($ssr['cta_subtitle']))
                                    <p>{{ $ssr['cta_subtitle'] }}</p>
                                @endif
                                <a href="/contact">Initiate Proposal</a>
                            </section>
                        @endif
                        <article>
                            <h1>{{ $ssr['h1'] }}</h1>
                            @if(!empty($ssr['description']))
                                <p>{{ $ssr['description'] }}</p>
                            @endif
                            @if(!empty($ssr['pillars']) && is_array($ssr['pillars']))
                                <section>
                                    @foreach($ssr['pillars'] as $pillar)
                                        <h2>{{ $pillar['title'] ?? '' }}</h2>
                                        <p>{{ $pillar['desc'] ?? '' }}</p>
                                    @endforeach
                                </section>
                            @endif
                        </article>
                    @elseif(($ssr['type'] ?? null) === 'index')
                        <section>
                            <h1>{{ $ssr['h1'] }}</h1>
                            @if(!empty($ssr['description']))
                                <p>{{ $ssr['description'] }}</p>
                            @endif
                            @if(!empty($ssr['items']))
                                <ul>
                                    @foreach($ssr['items'] as $item)
                                        <li>
                                            <a href="{{ $item['url'] }}">{{ $item['title'] }}</a>
                                            @if(!empty($item['description']))
                                                <p>{{ $item['description'] }}</p>
                                            @endif
                                        </li>
                                    @endforeach
                                </ul>
                            @endif
                        </section>

                    @elseif(($ssr['type'] ?? null) === 'detail' && !empty($ssr['entry']))
                        @php
                            $e = $ssr['entry'];
                            $meta = $e['meta'] ?? [];
                            $content = $e['content'] ?? [];
                            $raw = $e['raw'] ?? [];
                            $allowedTags = '<p><br><h2><h3><h4><ul><ol><li><strong><em><a><code><pre><blockquote><table><thead><tbody><tr><th><td>';
                        @endphp
                        <article>
                            <h1>{{ $meta['title'] ?? '' }}</h1>
                            @if(!empty($meta['subtitle']))
                                <p>{{ $meta['subtitle'] }}</p>
                            @endif

                            @if(!empty($raw['charge_amount']) || !empty($raw['estimated_turn_around']))
                                <section>
                                    @if(!empty($raw['charge_amount']))
                                        <p>Price: ${{ $raw['charge_amount'] }}</p>
                                    @endif
                                    @if(!empty($raw['estimated_turn_around']))
                                        <p>Turnaround: {{ $raw['estimated_turn_around'] }} hours</p>
                                    @endif
                                    @if(!empty($raw['cta_label']))
                                        <p>{{ $raw['cta_label'] }}</p>
                                    @endif
                                </section>
                            @endif

                            @if(!empty($raw['deliverables']) && is_array($raw['deliverables']))
                                <section>
                                    <h2>Key Deliverables</h2>
                                    <ul>
                                        @foreach($raw['deliverables'] as $item)
                                            <li>{{ $item }}</li>
                                        @endforeach
                                    </ul>
                                </section>
                            @endif

                            @if(!empty($content['executive_summary']))
                                <section>
                                    <h2>Executive Summary</h2>
                                    <div>{!! strip_tags($content['executive_summary'], $allowedTags) !!}</div>
                                </section>
                            @endif

                            @if(!empty($content['problem_statement']))
                                <section>
                                    <h2>Problem Statement</h2>
                                    <div>{!! strip_tags($content['problem_statement'], $allowedTags) !!}</div>
                                </section>
                            @endif

                            @if(!empty($content['body']))
                                <section>
                                    <div>{!! strip_tags($content['body'], $allowedTags) !!}</div>
                                </section>
                            @endif

                            @if(!empty($content['blocks']) && is_array($content['blocks']))
                                @foreach($content['blocks'] as $block)
                                    @if(!empty($block['heading']) || !empty($block['body']) || !empty($block['content']))
                                        <section>
                                            @if(!empty($block['heading']))
                                                <h2>{{ $block['heading'] }}</h2>
                                            @endif
                                            @if(!empty($block['body'] ?? $block['content'] ?? null))
                                                <div>{!! strip_tags($block['body'] ?? $block['content'], $allowedTags) !!}</div>
                                            @endif
                                        </section>
                                    @endif
                                @endforeach
                            @endif

                            @if(!empty($raw['task_needs']) && is_array($raw['task_needs']))
                                <section>
                                    <h2>Required Inputs</h2>
                                    <ul>
                                        @foreach($raw['task_needs'] as $need)
                                            <li>{{ $need }}</li>
                                        @endforeach
                                    </ul>
                                </section>
                            @endif
                        </article>
                    @endif
                </main>
            @endif
        </div>
    </body>
</html>