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
        $staticRoutes = ['/', '/work', '/services', '/products', '/contact'];

        $whitePapersSchema = CmsSchema::where('slug', 'white-papers')->first();
        $entries = $whitePapersSchema
            ? CmsEntry::where('schema_id', $whitePapersSchema->id)
                ->where('is_published', true)
                ->orderBy('updated_at', 'desc')
                ->get()
            : collect();

        $xml = '<?xml version="1.0" encoding="UTF-8"?>' . "\n";
        $xml .= '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' . "\n";

        foreach ($staticRoutes as $route) {
            $xml .= "  <url>\n";
            $xml .= "    <loc>" . htmlspecialchars($baseUrl . $route, ENT_XML1) . "</loc>\n";
            $xml .= "    <changefreq>weekly</changefreq>\n";
            $xml .= "  </url>\n";
        }

        foreach ($entries as $entry) {
            $xml .= "  <url>\n";
            $xml .= "    <loc>" . htmlspecialchars($baseUrl . '/work/' . $entry->slug, ENT_XML1) . "</loc>\n";
            $xml .= "    <lastmod>" . $entry->updated_at->toAtomString() . "</lastmod>\n";
            $xml .= "    <changefreq>monthly</changefreq>\n";
            $xml .= "  </url>\n";
        }

        $xml .= '</urlset>';

        return response($xml, 200)->header('Content-Type', 'application/xml');
    }
}