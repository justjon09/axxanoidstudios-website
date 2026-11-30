<?php

namespace App\Services;

use App\Models\CmsEntry;
use Illuminate\Support\Str;

class CmsDataTransformer
{
    public static function transform(CmsEntry $entry, ?string $schemaSlug = null): array
    {
        $data = is_array($entry->data) ? $entry->data : [];
        $resolvedSchema = $schemaSlug ?? $entry->schema?->slug ?? 'default';

        $body = $data['main_body']
            ?? $data['body']
            ?? $data['content']
            ?? $data['description']
            ?? '';

        $description = $data['seo_description']
            ?? $data['summary']
            ?? $data['description']
            ?? (!empty($body) ? Str::limit(strip_tags((string) $body), 160) : '');

        $image = $data['og_image']
            ?? $data['diagram_url']
            ?? $data['banner_image']
            ?? $data['image']
            ?? null;

        $blocks = is_array($data['blocks'] ?? null) ? $data['blocks'] : [];

        return [
            'id' => $entry->id,
            'slug' => $entry->slug,
            'schema' => $resolvedSchema,
            'is_published' => (bool) $entry->is_published,
            'updated_at' => $entry->updated_at,
            'meta' => [
                'title' => $entry->title,
                'seo_title' => $data['seo_title'] ?? null,
                'description' => $description,
                'image' => $image,
                'canonical_url' => $data['canonical_url'] ?? null,
            ],
            'content' => [
                'body' => $body,
                'blocks' => $blocks,
            ],
            'raw' => $data,
        ];
    }
}