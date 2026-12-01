<?php

namespace App\Services;

use App\Models\CmsEntry;
use App\Models\Media;
use Illuminate\Support\Str;

class CmsDataTransformer
{
    public static function transform(CmsEntry $entry, ?string $schemaSlug = null): array
    {
        $data = is_array($entry->data) ? $entry->data : [];
        $resolvedSchema = $schemaSlug ?? $entry->schema?->slug ?? 'default';

        $body = $data['body_content']
            ?? $data['main_body']
            ?? $data['body']
            ?? $data['content']
            ?? $data['description']
            ?? '';

        $description = $data['meta_description']
            ?? $data['seo_description']
            ?? $data['summary']
            ?? $data['subtitle']
            ?? (!empty($data['executive_summary']) ? Str::limit(strip_tags((string) $data['executive_summary']), 160) : null)
            ?? (!empty($body) ? Str::limit(strip_tags((string) $body), 160) : '');

        $coverImage = $data['og_image']
            ?? $data['diagram_url']
            ?? $data['banner_image']
            ?? $data['image']
            ?? null;

        if (!$coverImage && !empty($data['cover_image_id'])) {
            $media = Media::find($data['cover_image_id']);
            $coverImage = $media?->file_path;
        }

        $pdfUrl = null;
        if (!empty($data['pdf_asset_id'])) {
            $pdfMedia = Media::find($data['pdf_asset_id']);
            $pdfUrl = $pdfMedia?->file_path;
        }

        $blocks = is_array($data['blocks'] ?? null) ? $data['blocks'] : [];

        return [
            'id' => $entry->id,
            'slug' => $entry->slug,
            'schema' => $resolvedSchema,
            'is_published' => (bool) $entry->is_published,
            'updated_at' => $entry->updated_at,
            'meta' => [
                'title' => $entry->title,
                'subtitle' => $data['subtitle'] ?? null,
                'seo_title' => $data['seo_title'] ?? null,
                'description' => $description,
                'image' => $coverImage,
                'pdf_url' => $pdfUrl,
                'canonical_url' => $data['canonical_url'] ?? null,
            ],
            'content' => [
                'body' => $body,
                'executive_summary' => $data['executive_summary'] ?? null,
                'problem_statement' => $data['problem_statement'] ?? null,
                'blocks' => $blocks,
            ],
            'raw' => $data,
        ];
    }
}