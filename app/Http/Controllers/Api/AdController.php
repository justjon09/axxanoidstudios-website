<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\CmsEntry;
use App\Models\CmsSchema;

class AdController extends Controller
{
    public function byGroup(string $group)
    {
        $schema = CmsSchema::whereIn('slug', ['affiliates-or-ads', 'affiliates_or_ads'])->first();

        if (!$schema) {
            return response()->json([]);
        }

        $targetGroup = strtoupper(trim($group));

        $activeAds = CmsEntry::where('schema_id', $schema->id)
            ->where('is_published', true)
            ->get()
            ->filter(function ($entry) use ($targetGroup) {
                $data = $entry->data ?? [];
                $isActive = filter_var($data['is_active'] ?? false, FILTER_VALIDATE_BOOLEAN);
                $entryGroup = strtoupper(trim((string) ($data['ad_group'] ?? '')));

                return $isActive && $entryGroup === $targetGroup;
            })
            ->shuffle()
            ->values();

        return response()->json($activeAds);
    }
}