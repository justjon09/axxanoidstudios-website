<?php

namespace App\Mail;

use App\Models\Lead;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;

class AgentTaskNotification extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(
        public Lead $lead,
        public string $agentName,
        public ?string $taskSlug = null,
        public ?string $taskTitle = null,
    ) {}

    public function build(): static
    {
        $title = $this->taskTitle ?: ($this->taskSlug ?: 'Agent Task');
        $subject = "[Axxanoid Task #{$this->lead->id}] {$title}";

        $requirementsHtml = nl2br(e((string) $this->lead->requirements));
        $pollUrl = e(url('/api/remote/task-leads'));
        $adminUrl = e(url("/admin/leads/{$this->lead->id}"));

        $html = <<<HTML
<div style="font-family: ui-monospace, SFMono-Regular, Menlo, monospace; background:#0f172a; color:#e2e8f0; padding:24px; border-radius:8px;">
  <h2 style="margin:0 0 12px; color:#38bdf8;">New Inbound Agent Task (#{$this->lead->id})</h2>
  <p style="margin:0 0 16px; color:#94a3b8;">Assigned Agent: <strong style="color:#fff;">{$this->escape($this->agentName)}</strong></p>
  <table style="width:100%; border-collapse:collapse; margin-bottom:16px; font-size:13px;">
    <tr><td style="padding:6px 0; color:#94a3b8; width:130px;">Task:</td><td style="color:#fff;">{$this->escape($title)} ({$this->escape((string) $this->taskSlug)})</td></tr>
    <tr><td style="padding:6px 0; color:#94a3b8;">Client:</td><td style="color:#fff;">{$this->escape($this->lead->name)}</td></tr>
    <tr><td style="padding:6px 0; color:#94a3b8;">Client Email:</td><td style="color:#38bdf8;">{$this->escape($this->lead->email)}</td></tr>
  </table>
  <div style="padding:14px; background:#020617; border:1px solid #1e293b; border-radius:6px; margin-bottom:16px; font-size:13px; line-height:1.5;">
    {$requirementsHtml}
  </div>
  <p style="margin:0; font-size:12px; color:#94a3b8;">
    Admin: <a href="{$adminUrl}" style="color:#38bdf8;">{$adminUrl}</a><br/>
    Remote Poll: {$pollUrl}
  </p>
</div>
HTML;

        return $this->subject($subject)
            ->replyTo($this->lead->email, $this->lead->name)
            ->html($html);
    }

    private function escape(string $value): string
    {
        return e($value);
    }
}