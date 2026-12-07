<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Mail\AgentTaskNotification;
use App\Models\CmsEntry;
use App\Models\CmsSchema;
use App\Models\Lead;
use App\Models\User;
use App\Models\LeadEmail;
use App\Models\LeadNote;
use App\Services\LeadEmailService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Validator;

class LeadController extends Controller
{
    private function notifyAssignedAgent(Lead $lead, ?string $taskSlug, ?string $taskTitle): void
    {
        $agentIdentifier = 'Noid';

        if ($taskSlug) {
            $schema = CmsSchema::where('slug', 'tasks')->first();
            if ($schema) {
                $entry = CmsEntry::where('schema_id', $schema->id)
                    ->where('slug', $taskSlug)
                    ->first();

                if ($entry) {
                    $agentIdentifier = trim((string) ($entry->data['agent_id'] ?? $entry->data['agent_name'] ?? 'Noid')) ?: 'Noid';
                }
            }
        }

        $agent = User::where('name', $agentIdentifier)->first()
            ?? User::whereRaw('LOWER(name) = ?', [strtolower($agentIdentifier)])->first()
            ?? User::find(1);

        if (!$agent || empty($agent->email)) {
            Log::warning("No agent email found for agent_task lead #{$lead->id} (agent_id: {$agentIdentifier}).");
            return;
        }

        try {
            Mail::to($agent->email)->send(
                new AgentTaskNotification($lead, $agentIdentifier, $taskSlug, $taskTitle)
            );
        } catch (\Throwable $e) {
            Log::error("Failed to email agent {$agent->email} for lead #{$lead->id}: {$e->getMessage()}");
        }
    }

    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:255',
            'email' => 'required|email|max:255',
            'company' => 'nullable|string|max:255',
            'service_category' => 'sometimes|string|max:100',
            'requirements' => 'nullable|string',
            'quote_estimate' => 'nullable|numeric',
            'spec_answers' => 'nullable|array',
            'task_inputs' => 'nullable|array',
            'transcript' => 'nullable|string',
        ]);

        if ($validator->fails()) {
            return response()->json($validator->errors(), 422);
        }

        $taskSlug = $request->input('task_slug');
        $taskInput = $request->input('input');
        $taskInputs = $request->input('task_inputs');
        $specAnswers = $request->input('spec_answers');

        $transcript = $request->input('transcript');
        if ($taskSlug || $taskInput || $taskInputs) {
            $transcript = json_encode([
                'type' => 'agent_task',
                'task_slug' => $taskSlug,
                'task_title' => $request->input('task_title'),
                'task_inputs' => $taskInputs,
                'input' => $taskInput,
            ]);
        } elseif (is_array($specAnswers)) {
            $transcript = json_encode([
                'type' => 'spec_wizard',
                'spec_answers' => $specAnswers,
            ]);
        }

        $requirements = $request->input('requirements') ?: $taskInput;
        if (!$requirements && is_array($taskInputs) && count($taskInputs) > 0) {
            $lines = collect($taskInputs)
                ->map(fn ($v, $k) => "{$k}: " . (is_array($v) ? implode(', ', $v) : (string) $v))
                ->implode("\n");
            $taskLabel = $request->input('task_title') ?: $taskSlug ?: 'Agent Task';
            $requirements = "Task: {$taskLabel}\n\n{$lines}";
        }

        $lead = Lead::create([
            'name' => $request->input('name'),
            'email' => $request->input('email'),
            'company' => $request->input('company'),
            'service_category' => $request->input('service_category', 'hours'),
            'quote_estimate' => $request->input('quote_estimate'),
            'requirements' => $requirements ?? '',
            'transcript' => $transcript,
            'status' => 'new',
        ]);

        if ($lead->service_category === 'agent_task') {
            $this->notifyAssignedAgent($lead, $taskSlug, $request->input('task_title'));
        }

        return response()->json($lead, 201);
    }

    public function index()
    {
        return Lead::orderBy('created_at', 'desc')->get();
    }

    public function show(string $id)
    {
        return response()->json(Lead::with(['notes', 'emails'])->findOrFail($id));
    }

    public function update(Request $request, string $id)
    {
        $lead = Lead::findOrFail($id);

        $validated = $request->validate([
            'name' => 'sometimes|required|string|max:255',
            'email' => 'sometimes|required|email|max:255',
            'company' => 'nullable|string|max:255',
            'service_category' => 'sometimes|required|string|max:100',
            'quote_estimate' => 'nullable|numeric',
            'requirements' => 'nullable|string',
            'status' => 'sometimes|required|string|in:new,reviewed,dispatched,closed',
        ]);

        $lead->update($validated);

        return response()->json($lead);
    }

    public function storeNote(Request $request, string $id)
    {
        $lead = Lead::findOrFail($id);
        $validated = $request->validate([
            'note' => 'required|string|max:5000',
        ]);

        $note = LeadNote::create([
            'lead_id' => $lead->id,
            'user_id' => $request->user()?->id,
            'author_name' => $request->user()?->name ?? 'Admin',
            'note' => $validated['note'],
        ]);

        return response()->json($note, 201);
    }

    public function sendEmail(Request $request, string $id, LeadEmailService $mailer)
    {
        $lead = Lead::findOrFail($id);
        $validated = $request->validate([
            'subject' => 'required|string|max:255',
            'body' => 'required|string',
        ]);

        $email = $mailer->sendTrackedEmail(
            $lead,
            $validated['subject'],
            $validated['body'],
            $request->user()?->id
        );

        return response()->json($email, 201);
    }

    public function trackOpen(string $token)
    {
        $email = LeadEmail::where('tracking_token', $token)->first();
        if ($email && $email->opened_at === null) {
            $email->update(['opened_at' => now()]);
        }

        $gif = base64_decode('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7');

        return response($gif, 200, [
            'Content-Type' => 'image/gif',
            'Cache-Control' => 'no-store, no-cache, must-revalidate, max-age=0',
        ]);
    }

    public function trackClick(Request $request, string $token)
    {
        $target = (string) $request->query('url', '');
        $scheme = parse_url($target, PHP_URL_SCHEME);

        if (!filter_var($target, FILTER_VALIDATE_URL) || !in_array($scheme, ['http', 'https'], true)) {
            abort(400, 'Invalid redirect URL.');
        }

        $email = LeadEmail::where('tracking_token', $token)->first();
        if ($email) {
            $email->increment('clicks_count');
            if ($email->opened_at === null) {
                $email->update(['opened_at' => now()]);
            }
        }

        return redirect()->away($target);
    }
}