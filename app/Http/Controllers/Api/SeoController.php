<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\CmsEntry;
use App\Models\CmsRedirect;
use App\Models\CmsSchema;
use Illuminate\Http\Request;

class SeoController extends Controller
{
    public function index()
    {
        return response()->json(
            CmsRedirect::orderBy('updated_at', 'desc')->get()
        );
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'from_path' => 'required|string|max:255|unique:cms_redirects,from_path',
            'to_path' => 'required|string|max:255',
            'status_code' => 'nullable|integer|in:301,302',
        ]);

        $from = '/' . ltrim($validated['from_path'], '/');
        $to = '/' . ltrim($validated['to_path'], '/');

        $redirect = CmsRedirect::create([
            'from_path' => $from,
            'to_path' => $to,
            'status_code' => $validated['status_code'] ?? 301,
        ]);

        return response()->json($redirect, 201);
    }

    public function destroy($id)
    {
        $redirect = CmsRedirect::findOrFail($id);
        $redirect->delete();

        return response()->json(null, 204);
    }

    public function sitemap()
    {
        $baseUrl = rtrim(config('app.url', 'http://localhost:8000'), '/');

        // Always-live static & core pages
        $staticRoutes = ['/', '/services', '/about', '/contact', '/privacy-policy', '/terms'];

        $xml = '<?xml version="1.0" encoding="UTF-8"?>' . "\n";
        $xml .= '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' . "\n";

        foreach ($staticRoutes as $route) {
            $xml .= "  <url>\n";
            $xml .= "    <loc>" . htmlspecialchars($baseUrl . $route, ENT_XML1) . "</loc>\n";
            $xml .= "    <changefreq>weekly</changefreq>\n";
            $xml .= "  </url>\n";
        }

        $schemaRoutes = [
            'white-papers' => ['index' => '/work', 'prefix' => '/work/'],
            'services' => ['index' => null, 'prefix' => '/services/'], // /services always listed above
            'tasks' => ['index' => '/tasks', 'prefix' => '/services/tasks/'],
            'solutions' => ['index' => null, 'prefix' => '/services/solutions/'],
            'digital-products' => ['index' => '/products', 'prefix' => '/products/'],
        ];

        foreach ($schemaRoutes as $schemaSlug => $cfg) {
            $schema = CmsSchema::where('slug', $schemaSlug)->where('is_public', true)->first();
            if (!$schema) {
                continue;
            }

            $entries = CmsEntry::where('schema_id', $schema->id)
                ->where('is_published', true)
                ->orderBy('updated_at', 'desc')
                ->get();

            // Skip schema index & entries when 0 published entries exist
            if ($entries->isEmpty()) {
                continue;
            }

            if (!empty($cfg['index'])) {
                $xml .= "  <url>\n";
                $xml .= "    <loc>" . htmlspecialchars($baseUrl . $cfg['index'], ENT_XML1) . "</loc>\n";
                $xml .= "    <lastmod>" . $entries->first()->updated_at->toAtomString() . "</lastmod>\n";
                $xml .= "    <changefreq>weekly</changefreq>\n";
                $xml .= "  </url>\n";
            }

            foreach ($entries as $entry) {
                $xml .= "  <url>\n";
                $xml .= "    <loc>" . htmlspecialchars($baseUrl . $cfg['prefix'] . $entry->slug, ENT_XML1) . "</loc>\n";
                $xml .= "    <lastmod>" . $entry->updated_at->toAtomString() . "</lastmod>\n";
                $xml .= "    <changefreq>monthly</changefreq>\n";
                $xml .= "  </url>\n";
            }
        }

        $xml .= '</urlset>';

        return response($xml, 200)->header('Content-Type', 'application/xml');
    }
}