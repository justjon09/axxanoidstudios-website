<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class LeadEmail extends Model
{
    use HasFactory;

    protected $table = 'lead_emails';

    protected $fillable = [
        'lead_id',
        'user_id',
        'direction',
        'sender_email',
        'recipient_email',
        'subject',
        'body',
        'tracking_token',
        'opened_at',
        'clicks_count',
        'sent_at',
    ];

    protected function casts(): array
    {
        return [
            'opened_at' => 'datetime',
            'sent_at' => 'datetime',
            'clicks_count' => 'integer',
        ];
    }

    public function lead()
    {
        return $this->belongsTo(Lead::class);
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}