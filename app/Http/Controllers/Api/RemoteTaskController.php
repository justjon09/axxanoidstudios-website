<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\CmsEntry;
use App\Models\CmsSchema;
use App\Models\Lead;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;

class RemoteTaskController extends Controller
{
    // POST /api/remote/tasks — Remote task creation / upsert
    public function storeTask(Request $request)
    {
        $schema = CmsSchema::with('fields')->where('slug', 'tasks')->firstOrFail();

        $payload = $request->all();
        if (empty($payload['slug']) && !empty($payload['title'])) {
            $payload['slug'] = Str::slug($payload['title']);
        }
        if (!isset($payload['data']) || !is_array($payload['data'])) {
            $payload['data'] = [];
        }

        $rules = [
            'title' => 'required|string|max:255',
            'slug' => 'required|string|max:255',
            'is_published' => 'boolean',
            'data' => 'required|array',
            'data.main_body' => 'nullable|string',
        ];

        foreach ($schema->fields as $field) {
            $rules['data.' . $field->handle] = $field->validation_rules ?: 'nullable';
        }

        $validator = Validator::make($payload, $rules);
        if ($validator->fails()) {
            return response()->json($validator->errors(), 422);
        }

        $entry = CmsEntry::updateOrCreate(
            ['schema_id' => $schema->id, 'slug' => $payload['slug']],
            [
                'title' => $payload['title'],
                'data' => $payload['data'],
                'is_published' => (bool) ($payload['is_published'] ?? true),
            ]
        );

        return response()->json($entry, 201);
    }

    // GET /api/remote/task-leads — Poll submitted Task capture forms
    public function pollLeads(Request $request)
    {
        $status = $request->query('status', 'new');
        $taskSlug = $request->query('task_slug');

        $query = Lead::where('service_category', 'agent_task')
            ->orderBy('created_at', 'asc');

        if ($status !== 'all') {
            $query->where('status', $status);
        }

        $leads = $query->get()->map(function (Lead $lead) {
            $meta = json_decode((string) $lead->transcript, true);
            $lead->task_payload = is_array($meta) ? $meta : null;
            return $lead;
        });

        if ($taskSlug) {
            $leads = $leads->filter(
                fn ($lead) => ($lead->task_payload['task_slug'] ?? null) === $taskSlug
            )->values();
        }

        return response()->json($leads);
    }

    // PATCH /api/remote/task-leads/{id} — Acknowledge/update polled submission status
    public function updateLeadStatus(Request $request, string $id)
    {
        $validated = $request->validate([
            'status' => 'required|string|in:new,reviewed,dispatched,closed',
        ]);

        $lead = Lead::where('service_category', 'agent_task')->findOrFail($id);
        $lead->update(['status' => $validated['status']]);

        return response()->json($lead);
    }

    // GET /api/remote/task-use — Machine-readable contract & active task inventory for remote agents
    public function taskUse()
    {
        $schema = CmsSchema::with('fields')->where('slug', 'tasks')->firstOrFail();

        $existingTasks = CmsEntry::where('schema_id', $schema->id)
            ->orderBy('updated_at', 'desc')
            ->get(['id', 'title', 'slug', 'is_published', 'updated_at'])
            ->map(fn ($t) => [
                'id' => $t->id,
                'title' => $t->title,
                'slug' => $t->slug,
                'is_published' => (bool) $t->is_published,
                'public_url' => url("/services/tasks/{$t->slug}"),
                'updated_at' => $t->updated_at,
            ]);

        return response()->json([
            'auth' => [
                'header' => 'X-API-KEY',
                'required_headers' => [
                    'Accept' => 'application/json',
                    'Content-Type' => 'application/json',
                ],
            ],
            'endpoints' => [
                'create_or_update_task' => [
                    'method' => 'POST',
                    'url' => url('/api/remote/tasks'),
                    'top_level_fields' => [
                        'title' => 'required|string|max:255',
                        'slug' => 'nullable|string|max:255 (auto-slugged from title if omitted)',
                        'is_published' => 'boolean (defaults to true)',
                        'data' => 'required|array',
                    ],
                ],
                'poll_task_leads' => [
                    'method' => 'GET',
                    'url' => url('/api/remote/task-leads'),
                    'query_params' => [
                        'status' => 'new | reviewed | dispatched | closed | all (default: new)',
                        'task_slug' => 'optional slug filter',
                    ],
                ],
                'update_lead_status' => [
                    'method' => 'PATCH',
                    'url' => url('/api/remote/task-leads/{id}'),
                    'body' => ['status' => 'required|in:new,reviewed,dispatched,closed'],
                ],
            ],
            'schema' => [
                'name' => $schema->name,
                'slug' => $schema->slug,
                'universal_field' => [
                    'handle' => 'main_body',
                    'field_type' => 'wysiwyg',
                    'validation_rules' => 'nullable|string',
                ],
                'fields' => $schema->fields->map(fn ($f) => [
                    'label' => $f->label,
                    'handle' => $f->handle,
                    'field_type' => $f->field_type,
                    'validation_rules' => $f->validation_rules,
                    'sort_order' => $f->sort_order,
                ]),
            ],
            'active_tasks' => $existingTasks,
        ]);
    }
}