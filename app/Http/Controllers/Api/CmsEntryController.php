<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\CmsEntry;
use App\Models\CmsSchema;
use App\Models\CmsRedirect;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;
use App\Services\CmsDataTransformer;
use App\Models\Media;

class CmsEntryController extends Controller
{
    public function index(Request $request, string $schemaSlug)
    {
        $isAdmin = $request->is('api/admin/*');

        $schemaQuery = CmsSchema::where('slug', $schemaSlug);
        if (!$isAdmin) {
            $schemaQuery->where('is_public', true);
        }
        $schema = $schemaQuery->firstOrFail();

        $query = CmsEntry::where('schema_id', $schema->id)->orderBy('updated_at', 'desc');

        if (!$isAdmin) {
            $query->where('is_published', true);
        } elseif ($request->has('published')) {
            $query->where('is_published', $request->query('published') === '1');
        }

        return response()->json($query->get());
    }

    public function showAdmin(string $id)
    {
        $entry = CmsEntry::with(['schema.fields', 'revisions'])->findOrFail($id);
        return response()->json($entry);
    }

    public function store(Request $request, string $schemaSlug)
    {
        $schema = CmsSchema::with('fields')->where('slug', $schemaSlug)->firstOrFail();

        $payload = $request->all();
        if (empty($payload['slug']) && !empty($payload['title'])) {
            $payload['slug'] = Str::slug($payload['title']);
        }
        if (!isset($payload['data']) || !is_array($payload['data'])) {
            $payload['data'] = [];
        }

        $rules = [
            'title' => 'required|string|max:255',
            'slug' => 'required|string|max:255|unique:cms_entries,slug,NULL,id,schema_id,' . $schema->id,
            'is_published' => 'boolean',
            'data' => 'present|array',
            'data.main_body' => 'nullable|string',
        ];

        foreach ($schema->fields as $field) {
            $rules['data.' . $field->handle] = $field->validation_rules ? $field->validation_rules : 'nullable';
        }

        $validator = Validator::make($payload, $rules);

        if ($validator->fails()) {
            return response()->json($validator->errors(), 422);
        }

        $entry = CmsEntry::create([
            'schema_id' => $schema->id,
            'title' => $payload['title'],
            'slug' => $payload['slug'],
            'data' => $payload['data'],
            'is_published' => (bool) ($payload['is_published'] ?? false),
            'author_id' => $request->user()?->id,
        ]);

        return response()->json($entry, 201);
    }

    public function show(string $schemaSlug, string $entrySlug)
    {
        $schema = CmsSchema::where('slug', $schemaSlug)->where('is_public', true)->firstOrFail();
        $entry = CmsEntry::where('schema_id', $schema->id)
            ->where('slug', $entrySlug)
            ->where('is_published', true)
            ->firstOrFail();

        return response()->json($entry);
    }

    public function update(Request $request, string $id)
    {
        $entry = CmsEntry::findOrFail($id);
        $schema = CmsSchema::with('fields')->findOrFail($entry->schema_id);
        $oldSlug = $entry->slug;

        $payload = $request->all();
        if (isset($payload['title']) && empty($payload['slug'])) {
            $payload['slug'] = Str::slug($payload['title']);
        }

        $rules = [
            'title' => 'sometimes|required|string|max:255',
            'slug' => 'sometimes|required|string|max:255|unique:cms_entries,slug,' . $id . ',id,schema_id,' . $schema->id,
            'is_published' => 'sometimes|boolean',
            'data' => 'sometimes|array',
            'data.main_body' => 'nullable|string',
        ];

        foreach ($schema->fields as $field) {
            $rules['data.' . $field->handle] = $field->validation_rules ? $field->validation_rules : 'nullable';
        }

        $validator = Validator::make($payload, $rules);

        if ($validator->fails()) {
            return response()->json($validator->errors(), 422);
        }

        $entry->update([
            'title' => $payload['title'] ?? $entry->title,
            'slug' => $payload['slug'] ?? $entry->slug,
            'data' => $payload['data'] ?? $entry->data,
            'is_published' => isset($payload['is_published']) ? (bool) $payload['is_published'] : $entry->is_published,
        ]);

        $newSlug = $entry->slug;
        if ($oldSlug && $newSlug && $oldSlug !== $newSlug) {
            $prefix = match ($schema->slug) {
                'white-papers' => '/work',
                'digital-products' => '/products',
                default => '/' . $schema->slug,
            };

            CmsRedirect::updateOrCreate(
                ['from_path' => $prefix . '/' . $oldSlug],
                ['to_path' => $prefix . '/' . $newSlug, 'status_code' => 301]
            );
        }

        return response()->json($entry->fresh(['revisions']));
    }

    public function destroy(string $id)
    {
        $entry = CmsEntry::findOrFail($id);
        $entry->delete();

        return response()->json(null, 204);
    }

    public function themeIndex(Request $request, string $schemaSlug)
    {
        $isAdmin = $request->is('api/admin/*');

        $schemaQuery = CmsSchema::where('slug', $schemaSlug);
        if (!$isAdmin) {
            $schemaQuery->where('is_public', true);
        }
        $schema = $schemaQuery->firstOrFail();

        $query = CmsEntry::where('schema_id', $schema->id)->orderBy('updated_at', 'desc');

        if (!$isAdmin) {
            $query->where('is_published', true);
        } elseif ($request->has('published')) {
            $query->where('is_published', $request->query('published') === '1');
        }

        $transformed = $query->get()->map(
            fn (CmsEntry $entry) => CmsDataTransformer::transform($entry, $schema->slug)
        );

        return response()->json($transformed);
    }

    public function themeShow(string $schemaSlug, string $entrySlug)
    {
        $schema = CmsSchema::where('slug', $schemaSlug)->where('is_public', true)->firstOrFail();
        $entry = CmsEntry::where('schema_id', $schema->id)
            ->where('slug', $entrySlug)
            ->where('is_published', true)
            ->firstOrFail();

        return response()->json(
            CmsDataTransformer::transform($entry, $schema->slug)
        );
    }

    public function themeBlueprint(Request $request, string $schemaSlug)
    {
        $schema = CmsSchema::with('fields')
            ->where('slug', $schemaSlug)
            ->where('is_public', true)
            ->firstOrFail();

        $entries = CmsEntry::where('schema_id', $schema->id)
            ->where('is_published', true)
            ->orderBy('updated_at', 'desc')
            ->get()
            ->map(fn (CmsEntry $entry) => $this->attachResolvedMedia($entry, $schema));

        return response()->json([
            'schema' => $schema,
            'entries' => $entries,
        ]);
    }

    public function themeBlueprintShow(string $schemaSlug, string $entrySlug)
    {
        $schema = CmsSchema::with('fields')
            ->where('slug', $schemaSlug)
            ->where('is_public', true)
            ->firstOrFail();

        $entry = CmsEntry::where('schema_id', $schema->id)
            ->where('slug', $entrySlug)
            ->where('is_published', true)
            ->firstOrFail();

        return response()->json([
            'schema' => $schema,
            'entry' => $this->attachResolvedMedia($entry, $schema),
        ]);
    }

    private function attachResolvedMedia(CmsEntry $entry, CmsSchema $schema): array
    {
        $transformed = CmsDataTransformer::transform($entry, $schema->slug);
        $mediaMap = [];

        foreach ($schema->fields as $field) {
            if ($field->field_type === 'media') {
                $val = $transformed['raw'][$field->handle] ?? null;
                if (is_numeric($val)) {
                    $media = Media::find((int) $val);
                    if ($media) {
                        $mediaMap[$field->handle] = [
                            'file_path' => $media->file_path,
                            'file_name' => $media->file_name,
                            'mime_type' => $media->mime_type,
                        ];
                    }
                } elseif (is_string($val) && $val !== '') {
                    $mediaMap[$field->handle] = [
                        'file_path' => $val,
                        'file_name' => basename($val),
                        'mime_type' => preg_match('/\.(jpg|jpeg|png|webp|gif|svg)$/i', $val) ? 'image/*' : 'application/octet-stream',
                    ];
                }
            }
        }

        $transformed['resolved_media'] = $mediaMap;
        return $transformed;
    }
}