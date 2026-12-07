<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\CmsEntry;
use App\Models\CmsOption;
use App\Models\CmsSchema;
use App\Models\Lead;
use App\Models\Media;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    public function stats()
    {
        return response()->json([
            'schemas_count' => CmsSchema::count(),
            'entries_total' => CmsEntry::count(),
            'entries_published' => CmsEntry::where('is_published', true)->count(),
            'media_count' => Media::count(),
            'leads_total' => Lead::count(),
            'leads_new' => Lead::where('status', 'new')->count(),
        ]);
    }

    public function getOption(string $key)
    {
        $option = CmsOption::where('option_key', $key)->first();

        return response()->json([
            'option_key' => $key,
            'option_value' => $option ? $option->option_value : '',
            'updated_at' => $option?->updated_at,
        ]);
    }

    public function saveOption(Request $request, string $key)
    {
        $validated = $request->validate([
            'option_value' => 'nullable|string',
        ]);

        $option = CmsOption::updateOrCreate(
            ['option_key' => $key],
            ['option_value' => $validated['option_value'] ?? '']
        );

        return response()->json($option);
    }

    public function siteConfig()
    {
        $options = CmsOption::whereIn('option_key', [
            'ga4_measurement_id',
            'home_config',
            'footer_config',
        ])->pluck('option_value', 'option_key');

        $ga4 = $options->get('ga4_measurement_id');
        $homeConfig = json_decode((string) $options->get('home_config', ''), true);
        $footerConfig = json_decode((string) $options->get('footer_config', ''), true);

        return response()->json([
            'ga4_measurement_id' => $ga4 ? trim($ga4) : null,
            'home_config' => is_array($homeConfig) ? $homeConfig : null,
            'footer_config' => is_array($footerConfig) ? $footerConfig : null,
        ]);
    }
}