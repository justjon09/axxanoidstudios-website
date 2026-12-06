<?php

namespace App\Services;

use App\Models\Lead;
use App\Models\LeadEmail;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;

class LeadEmailService
{
    public function sendTrackedEmail(Lead $lead, string $subject, string $body, ?int $userId = null): LeadEmail
    {
        $token = Str::random(40);
        $escapedBody = e($body);

        // Convert http/https URLs into tracked click redirects
        $linkedBody = preg_replace_callback(
            '/(https?:\/\/[^\s<]+)/i',
            function ($matches) use ($token) {
                $rawUrl = html_entity_decode($matches[1], ENT_QUOTES, 'UTF-8');
                $trackUrl = url('/api/track/click/' . $token) . '?url=' . urlencode($rawUrl);
                return '<a href="' . e($trackUrl) . '" style="color:#0284c7;">' . $matches[1] . '</a>';
            },
            $escapedBody
        );

        $pixelUrl = e(url('/api/track/open/' . $token));
        $formattedBody = nl2br($linkedBody);

        $html = <<<HTML
<div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; color:#0f172a; line-height:1.6; font-size:14px;">
  {$formattedBody}
  <img src="{$pixelUrl}" width="1" height="1" alt="" style="display:none;" />
</div>
HTML;

        Mail::html($html, function ($message) use ($lead, $subject) {
            $message->to($lead->email, $lead->name)->subject($subject);
        });

        return LeadEmail::create([
            'lead_id' => $lead->id,
            'user_id' => $userId,
            'direction' => 'outbound',
            'sender_email' => config('mail.from.address'),
            'recipient_email' => $lead->email,
            'subject' => $subject,
            'body' => $body,
            'tracking_token' => $token,
            'sent_at' => now(),
        ]);
    }
}