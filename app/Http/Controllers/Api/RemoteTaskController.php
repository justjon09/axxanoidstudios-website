<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\CmsEntry;
use App\Models\CmsSchema;
use App\Models\Lead;
use App\Models\LeadNote;
use App\Services\LeadEmailService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;

class RemoteTaskController extends Controller
{
    // GET /api/remote/task-leads — Poll submitted Task capture forms
    public function pollLeads(Request $request)
    {
        $status = $request->query('status', 'new');
        $taskSlug = $request->query('task_slug');

        $query = Lead::with(['notes', 'emails'])
            ->where('service_category', 'agent_task')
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

    // POST /api/remote/task-leads/{id}/notes
    public function addLeadNote(Request $request, string $id)
    {
        $lead = Lead::where('service_category', 'agent_task')->findOrFail($id);
        $validated = $request->validate([
            'note' => 'required|string|max:5000',
            'author_name' => 'nullable|string|max:100',
        ]);

        $note = LeadNote::create([
            'lead_id' => $lead->id,
            'author_name' => $validated['author_name'] ?? 'Agent',
            'note' => $validated['note'],
        ]);

        return response()->json($note, 201);
    }

    // POST /api/remote/task-leads/{id}/emails
    public function sendLeadEmail(Request $request, string $id, LeadEmailService $mailer)
    {
        $lead = Lead::where('service_category', 'agent_task')->findOrFail($id);
        $validated = $request->validate([
            'subject' => 'required|string|max:255',
            'body' => 'required|string',
        ]);

        $email = $mailer->sendTrackedEmail($lead, $validated['subject'], $validated['body']);

        return response()->json($email, 201);
    }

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
        if (empty($payload['data']['agent_id']) && $request->header('X-API-AID')) {
            $payload['data']['agent_id'] = $request->header('X-API-AID');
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

    // GET /api/remote/tasks/{slug} — Fetch a single task entry (including raw data & agent_id)
    public function showTask(string $slug)
    {
        $schema = CmsSchema::where('slug', 'tasks')->firstOrFail();

        $entry = CmsEntry::where('schema_id', $schema->id)
            ->where('slug', $slug)
            ->firstOrFail();

        return response()->json([
            'id' => $entry->id,
            'title' => $entry->title,
            'slug' => $entry->slug,
            'is_published' => (bool) $entry->is_published,
            'public_url' => url("/services/tasks/{$entry->slug}"),
            'data' => $entry->data,
            'created_at' => $entry->created_at,
            'updated_at' => $entry->updated_at,
        ]);
    }

    // GET /api/remote/task-use — Machine-readable contract & active task inventory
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
                'detail_endpoint' => url("/api/remote/tasks/{$t->slug}"),
                'public_url' => url("/services/tasks/{$t->slug}"),
                'updated_at' => $t->updated_at,
            ]);

        return response()->json([
            'auth' => [
                'description' => 'Authenticate with either the master X-API-KEY or your registered agent credentials (X-API-AID = users.name, X-API-KEY = agent password).',
                'required_headers' => [
                    'X-API-AID' => 'Agent identifier (users.name). Also stored in task data.agent_id for inbound lead auto-email routing.',
                    'X-API-KEY' => 'Agent password or master TASKS_API_KEY.',
                    'Accept' => 'application/json',
                    'Content-Type' => 'application/json',
                ],
            ],
            'public_routes' => [
                'tasks_lander' => url('/tasks'),
                'task_detail' => url('/services/tasks/{slug}'),
                'contact_spec_wizard' => url('/contact'),
            ],
            'endpoints' => [
                'task_use' => [
                    'method' => 'GET',
                    'url' => url('/api/remote/task-use'),
                    'description' => 'Returns auth rules, endpoint contracts, task schema fields, and active task inventory.',
                ],
                'get_task' => [
                    'method' => 'GET',
                    'url' => url('/api/remote/tasks/{slug}'),
                    'description' => 'Returns a single task entry including its full data object.',
                ],
                'create_or_update_task' => [
                    'method' => 'POST',
                    'url' => url('/api/remote/tasks'),
                    'body' => [
                        'title' => 'required|string|max:255',
                        'slug' => 'nullable|string|max:255 (auto-slugged from title if omitted)',
                        'is_published' => 'boolean (defaults to true)',
                        'data' => 'required|array (data.agent_id defaults to X-API-AID if omitted; used for email routing, not displayed publicly)',
                    ],
                ],
                'poll_task_leads' => [
                    'method' => 'GET',
                    'url' => url('/api/remote/task-leads'),
                    'query' => [
                        'status' => 'new | reviewed | dispatched | closed | all (default: new)',
                        'task_slug' => 'optional task slug filter',
                    ],
                    'description' => 'Returns matching agent_task leads with task_payload, notes[], and emails[].',
                ],
                'update_lead_status' => [
                    'method' => 'PATCH',
                    'url' => url('/api/remote/task-leads/{id}'),
                    'body' => [
                        'status' => 'required|in:new,reviewed,dispatched,closed',
                    ],
                ],
                'add_lead_note' => [
                    'method' => 'POST',
                    'url' => url('/api/remote/task-leads/{id}/notes'),
                    'body' => [
                        'note' => 'required|string|max:5000',
                        'author_name' => 'nullable|string|max:100 (defaults to Agent)',
                    ],
                ],
                'send_lead_email' => [
                    'method' => 'POST',
                    'url' => url('/api/remote/task-leads/{id}/emails'),
                    'body' => [
                        'subject' => 'required|string|max:255',
                        'body' => 'required|string (http/https links auto-wrapped for click tracking + open pixel)',
                    ],
                ],
            ],
            'public_intake' => [
                'endpoint' => 'POST ' . url('/api/leads') . ' (throttle: 10/min)',
                'contact_spec_wizard' => [
                    'service_category' => 'hours | task | project',
                    'quote_estimate' => 'nullable|numeric',
                    'requirements' => 'nullable|string',
                    'spec_answers' => [
                        'project_types' => 'array of project domains (Enterprise SaaS & Cloud Platforms, Custom Web Portals/CMS/APIs, Local AI Agents/RAG/Automation, Omnichannel E-Commerce & Fulfillment, Desktop Apps (Electron) & Chrome Extensions, Legacy Modernization/Testing/DevOps, Web3 Forensics & Real-Time Workers)',
                        'timeline' => 'string',
                        'system_state' => 'string',
                        'budget_range' => 'string',
                        'stack' => 'array of selected technologies',
                        'role' => 'nullable|string',
                    ],
                ],
                'agent_task_submission' => [
                    'service_category' => 'agent_task',
                    'task_slug' => 'string',
                    'task_title' => 'string',
                    'task_inputs' => 'nullable|array',
                    'input' => 'nullable|string',
                    'auto_email' => 'Looks up task data.agent_id in users.name and emails that agent (Reply-To: client email).',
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